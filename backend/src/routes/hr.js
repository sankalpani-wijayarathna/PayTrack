import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool, tx } from '../db.js';
import { HttpError, h, isDate, isMonth, isTime, money, tempPassword, text } from '../util.js';
import { admin, requireAuth } from '../middleware.js';
import { calcPayroll, loadSettings } from '../payroll.js';

const r = Router();
r.use(requireAuth());

const ENTITLEMENT = { Annual: 14, Casual: 7, Medical: 7 };
const PAY = `COALESCE((SELECT amount FROM allowances WHERE employee_id = e.employee_id AND name = 'Transport'), 0) AS transport,
  COALESCE((SELECT amount FROM allowances WHERE employee_id = e.employee_id AND name = 'Other'), 0) AS other,
  COALESCE((SELECT amount FROM deductions WHERE employee_id = e.employee_id AND name = 'Other'), 0) AS otherDed`;
const notify = (conn, to, msg) => conn.query('INSERT INTO notifications (recipient, text) VALUES (?, ?)', [to, msg]);

// ---- everything the signed-in person is allowed to see, in one request
r.get('/bootstrap', h(async (req, res) => {
  const isAdmin = req.user.role === 'admin', me = req.user.empId;
  if (!isAdmin && !me) return res.json({ employees: [], departments: [], attendance: [], leaves: [], payroll: [], notes: [] });
  const own = (col) => (isAdmin ? ['', []] : [` AND ${col} = ?`, [me]]);
  const [eW, eP] = own('e.employee_id');
  const [employees] = await pool.query(
    `SELECT e.employee_id, u.full_name, u.email, e.phone, e.department_id, e.position, e.joining_date, e.basic_salary, e.is_active, ${PAY}
     FROM employees e JOIN users u ON u.user_id = e.user_id WHERE 1=1${eW} ORDER BY e.employee_id`, eP);
  const [departments] = await pool.query('SELECT department_id, name FROM departments ORDER BY name');
  const [aW, aP] = own('employee_id');
  const [attendance] = await pool.query(
    `SELECT employee_id, work_date, TIME_FORMAT(check_in, '%H:%i') AS cin, TIME_FORMAT(check_out, '%H:%i') AS cout, status
     FROM attendance WHERE work_date >= DATE_SUB(CURDATE(), INTERVAL 120 DAY)${aW}`, aP);
  const [leaves] = await pool.query(`SELECT * FROM leave_requests WHERE 1=1${aW} ORDER BY created_at DESC, leave_id DESC`, aP);
  const [payroll] = await pool.query(`SELECT * FROM payroll WHERE 1=1${aW} ORDER BY period DESC`, aP);
  const [notes] = await pool.query('SELECT * FROM notifications WHERE recipient = ? ORDER BY notification_id DESC LIMIT 30', [isAdmin ? 'admin' : me]);
  res.json({
    employees: employees.map((e) => ({ id: e.employee_id, name: e.full_name, email: e.email, phone: e.phone || '', dept: e.department_id, position: e.position || '',
      joined: e.joining_date, basic: e.basic_salary, transport: e.transport, other: e.other, otherDed: e.otherDed, active: !!e.is_active })),
    departments: departments.map((d) => ({ id: d.department_id, name: d.name })),
    attendance: attendance.map((a) => ({ id: `${a.employee_id}-${a.work_date}`, empId: a.employee_id, date: a.work_date, in: a.cin || '', out: a.cout || '', status: a.status })),
    leaves: leaves.map((l) => ({ id: l.leave_id, empId: l.employee_id, type: l.leave_type, start: l.start_date, end: l.end_date, reason: l.reason, status: l.status })),
    payroll: payroll.map((p) => ({ id: `${p.employee_id}-${p.period}`, empId: p.employee_id, month: p.period, basic: p.basic, transport: p.transport, other: p.other_allowance,
      allowances: p.transport + p.other_allowance, otHours: p.ot_hours, overtime: p.overtime, gross: p.gross, epf: p.epf, otherDed: p.other_deduction, deductions: p.total_deductions, net: p.net })),
    notes: notes.map((n) => ({ id: n.notification_id, to: n.recipient, text: n.text, date: String(n.created_at).slice(0, 10), read: !!n.is_read })),
  });
}));

r.post('/notifications/read', h(async (req, res) => {
  await pool.query('UPDATE notifications SET is_read = 1 WHERE recipient = ?', [req.user.role === 'admin' ? 'admin' : req.user.empId]);
  res.json({ ok: true });
}));

// ---- departments
r.post('/departments', admin, h(async (req, res) => {
  await pool.query('INSERT INTO departments (name) VALUES (?)', [text(req.body?.name, 100, 'Department name')]);
  res.status(201).json({ ok: true });
}));
r.delete('/departments/:id', admin, h(async (req, res) => {
  const [[c]] = await pool.query('SELECT COUNT(*) AS n FROM employees WHERE department_id = ?', [req.params.id]);
  if (c.n) throw new HttpError(409, 'Move or remove this department’s employees first.');
  await pool.query('DELETE FROM departments WHERE department_id = ?', [req.params.id]);
  res.json({ ok: true });
}));

// ---- employees (creating one also creates their login account)
function cleanEmployee(b = {}) {
  const email = text(b.email, 190, 'Email').toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  const dept = Number(b.dept);
  if (!Number.isInteger(dept) || dept < 1) throw new HttpError(400, 'Choose a department.');
  if (!isDate(b.joined)) throw new HttpError(400, 'Enter a valid joining date.');
  return { name: text(b.name, 120, 'Full name'), email, phone: text(b.phone, 30, 'Phone', false), dept, position: text(b.position, 100, 'Position', false),
    joined: b.joined, basic: money(b.basic, 'Basic salary'), transport: money(b.transport, 'Transport allowance'), other: money(b.other, 'Other allowance'), otherDed: money(b.otherDed, 'Other deductions') };
}
const savePay = async (c, id, b) => {
  await c.query("INSERT INTO allowances (employee_id, name, amount) VALUES (?, 'Transport', ?), (?, 'Other', ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)", [id, b.transport, id, b.other]);
  await c.query("INSERT INTO deductions (employee_id, name, amount) VALUES (?, 'Other', ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)", [id, b.otherDed]);
};

r.post('/employees', admin, h(async (req, res) => {
  const b = cleanEmployee(req.body);
  const temp = tempPassword(), hash = await bcrypt.hash(temp, 12);
  const id = await tx(async (c) => {
    const [dep] = await c.query('SELECT 1 FROM departments WHERE department_id = ?', [b.dept]);
    if (!dep.length) throw new HttpError(400, 'Choose a department.');
    const [u] = await c.query("INSERT INTO users (email, full_name, password_hash, role, must_change_password) VALUES (?, ?, ?, 'employee', 1)", [b.email, b.name, hash]);
    const [[last]] = await c.query('SELECT employee_id FROM employees ORDER BY CAST(SUBSTRING(employee_id, 4) AS UNSIGNED) DESC LIMIT 1 FOR UPDATE');
    const eid = 'EMP' + String((last ? Number(last.employee_id.slice(3)) : 0) + 1).padStart(3, '0');
    await c.query('INSERT INTO employees (employee_id, user_id, department_id, phone, position, joining_date, basic_salary) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [eid, u.insertId, b.dept, b.phone, b.position, b.joined, b.basic]);
    await savePay(c, eid, b);
    await notify(c, eid, 'Welcome to PayTrack. Your account is ready.');
    return eid;
  });
  res.status(201).json({ id, email: b.email, tempPassword: temp });
}));

r.put('/employees/:id', admin, h(async (req, res) => {
  const b = cleanEmployee(req.body);
  await tx(async (c) => {
    const [[e]] = await c.query('SELECT user_id FROM employees WHERE employee_id = ?', [req.params.id]);
    if (!e) throw new HttpError(404, 'Employee not found.');
    await c.query('UPDATE users SET full_name = ?, email = ? WHERE user_id = ?', [b.name, b.email, e.user_id]);
    await c.query('UPDATE employees SET department_id = ?, phone = ?, position = ?, joining_date = ?, basic_salary = ? WHERE employee_id = ?',
      [b.dept, b.phone, b.position, b.joined, b.basic, req.params.id]);
    await savePay(c, req.params.id, b);
  });
  res.json({ ok: true });
}));

r.post('/employees/:id/toggle', admin, h(async (req, res) => {
  await tx(async (c) => {
    const [[e]] = await c.query('SELECT user_id, is_active FROM employees WHERE employee_id = ?', [req.params.id]);
    if (!e) throw new HttpError(404, 'Employee not found.');
    const next = e.is_active ? 0 : 1;
    await c.query('UPDATE employees SET is_active = ? WHERE employee_id = ?', [next, req.params.id]);
    await c.query('UPDATE users SET is_active = ? WHERE user_id = ?', [next, e.user_id]); // deactivated staff can no longer sign in
  });
  res.json({ ok: true });
}));

r.post('/employees/:id/reset-password', admin, h(async (req, res) => {
  const [[e]] = await pool.query('SELECT e.user_id, u.email FROM employees e JOIN users u ON u.user_id = e.user_id WHERE e.employee_id = ?', [req.params.id]);
  if (!e) throw new HttpError(404, 'Employee not found.');
  const temp = tempPassword();
  await pool.query('UPDATE users SET password_hash = ?, must_change_password = 1 WHERE user_id = ?', [await bcrypt.hash(temp, 12), e.user_id]);
  res.json({ id: req.params.id, email: e.email, tempPassword: temp });
}));

// ---- attendance (recorded by admin)
r.put('/attendance', admin, h(async (req, res) => {
  const { empId, date, in: cin, out: cout, status } = req.body || {};
  if (!isDate(date)) throw new HttpError(400, 'Enter a valid date.');
  if (!['Present', 'Late', 'Absent'].includes(status)) throw new HttpError(400, 'Choose a valid status.');
  if (!isTime(cin) || !isTime(cout)) throw new HttpError(400, 'Times must look like 08:30.');
  const [[e]] = await pool.query('SELECT 1 AS ok FROM employees WHERE employee_id = ?', [empId]);
  if (!e) throw new HttpError(404, 'Employee not found.');
  const [i, o] = status === 'Absent' ? [null, null] : [cin || null, cout || null];
  await pool.query('INSERT INTO attendance (employee_id, work_date, check_in, check_out, status) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE check_in = VALUES(check_in), check_out = VALUES(check_out), status = VALUES(status)', [empId, date, i, o, status]);
  res.json({ ok: true });
}));

// ---- leave
r.post('/leaves', h(async (req, res) => {
  if (req.user.role !== 'employee' || !req.user.empId) throw new HttpError(403, 'Only employees can request leave.');
  const { type, start, end } = req.body || {};
  if (!ENTITLEMENT[type]) throw new HttpError(400, 'Choose a leave type.');
  if (!isDate(start) || !isDate(end)) throw new HttpError(400, 'Enter valid dates.');
  const days = (Date.parse(end) - Date.parse(start)) / 864e5 + 1;
  if (!(days >= 1)) throw new HttpError(400, 'End date must be on or after the start date.');
  const [[u]] = await pool.query("SELECT COALESCE(SUM(DATEDIFF(end_date, start_date) + 1), 0) AS used FROM leave_requests WHERE employee_id = ? AND leave_type = ? AND status = 'Approved' AND YEAR(start_date) = ?", [req.user.empId, type, start.slice(0, 4)]);
  const left = ENTITLEMENT[type] - u.used;
  if (days > left) throw new HttpError(400, `You have ${left} ${type.toLowerCase()} day(s) left, but requested ${days}.`);
  await tx(async (c) => {
    await c.query('INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)', [req.user.empId, type, start, end, text(req.body.reason, 500, 'Reason')]);
    await notify(c, 'admin', `${req.user.name} requested ${type} leave.`);
  });
  res.status(201).json({ ok: true });
}));

r.put('/leaves/:id', admin, h(async (req, res) => {
  const status = req.body?.status;
  if (!['Approved', 'Rejected'].includes(status)) throw new HttpError(400, 'Choose Approved or Rejected.');
  await tx(async (c) => {
    const [[l]] = await c.query('SELECT * FROM leave_requests WHERE leave_id = ? FOR UPDATE', [req.params.id]);
    if (!l) throw new HttpError(404, 'Leave request not found.');
    if (l.status !== 'Pending') throw new HttpError(409, 'This request has already been decided.');
    await c.query('UPDATE leave_requests SET status = ?, decided_by = ? WHERE leave_id = ?', [status, req.user.id, l.leave_id]);
    await notify(c, l.employee_id, `Your ${l.leave_type} leave (${l.start_date}) was ${status.toLowerCase()}.`);
  });
  res.json({ ok: true });
}));

// ---- payroll
r.post('/payroll/run', admin, h(async (req, res) => {
  const month = req.body?.month;
  if (!isMonth(month)) throw new HttpError(400, 'Choose a valid month.');
  const s = await loadSettings();
  const count = await tx(async (c) => {
    const [emps] = await c.query(`SELECT e.employee_id, e.basic_salary AS basic, ${PAY} FROM employees e WHERE e.is_active = 1`);
    const [ot] = await c.query(
      `SELECT employee_id, SUM(GREATEST(0, TIME_TO_SEC(TIMEDIFF(check_out, check_in)) / 3600 - 8)) AS hrs FROM attendance
       WHERE work_date >= ? AND work_date < DATE_ADD(?, INTERVAL 1 MONTH) AND status <> 'Absent' AND check_in IS NOT NULL AND check_out IS NOT NULL GROUP BY employee_id`, [`${month}-01`, `${month}-01`]);
    const hours = Object.fromEntries(ot.map((o) => [o.employee_id, Math.round(Number(o.hrs) * 10) / 10]));
    const [done] = await c.query('SELECT employee_id FROM payroll WHERE period = ?', [month]);
    const had = new Set(done.map((d) => d.employee_id));
    for (const e of emps) {
      const p = calcPayroll(e, hours[e.employee_id] || 0, s);
      await c.query(
        `INSERT INTO payroll (employee_id, period, basic, transport, other_allowance, ot_hours, overtime, gross, epf, other_deduction, total_deductions, net)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE basic = VALUES(basic), transport = VALUES(transport), other_allowance = VALUES(other_allowance), ot_hours = VALUES(ot_hours), overtime = VALUES(overtime),
           gross = VALUES(gross), epf = VALUES(epf), other_deduction = VALUES(other_deduction), total_deductions = VALUES(total_deductions), net = VALUES(net), generated_at = NOW()`,
        [e.employee_id, month, p.basic, p.transport, p.other, p.otHours, p.overtime, p.gross, p.epf, p.otherDed, p.deductions, p.net]);
      if (!had.has(e.employee_id)) await notify(c, e.employee_id, `Your payslip for ${month} is available.`);
    }
    return emps.length;
  });
  res.json({ ok: true, count });
}));

export default r;
