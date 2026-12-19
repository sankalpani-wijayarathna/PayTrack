import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { useStore } from '../store';
import { PageHead, Table, downloadCsv } from '../components/ui';
import { palette } from '../charts';
import { hoursBetween, leaveDays, monthLabel, todayStr } from '../data';

export default function Reports() {
  const { employees, attendance, payroll, leaves, deptName, empName, departments } = useStore();
  const [tab, setTab] = useState('Attendance');
  const [month, setMonth] = useState(todayStr().slice(0, 7));
  const att = employees.filter((e) => e.active).map((e) => {
    const r = attendance.filter((a) => a.empId === e.id && a.date.startsWith(month));
    return { id: e.id, Employee: e.name, Present: r.filter((a) => a.status === 'Present').length, Late: r.filter((a) => a.status === 'Late').length, Absent: r.filter((a) => a.status === 'Absent').length, 'Overtime hours': +r.reduce((s, a) => s + Math.max(0, hoursBetween(a.in, a.out) - 8), 0).toFixed(1) };
  });
  const data = {
    Attendance: att,
    Employees: employees.map((e) => ({ id: e.id, ID: e.id, Name: e.name, Department: deptName(e.dept), Position: e.position, Joined: e.joined, 'Basic salary': e.basic, Status: e.active ? 'Active' : 'Inactive' })),
    Payroll: payroll.filter((p) => p.month === month).map((p) => ({ id: p.id, Employee: empName(p.empId), Gross: p.gross, Deductions: p.deductions, Net: p.net })),
    Leave: leaves.map((l) => ({ id: l.id, Employee: empName(l.empId), Type: l.type, From: l.start, To: l.end, Days: leaveDays(l.start, l.end), Status: l.status })),
  };
  const rows = data[tab];
  const cols = rows.length ? Object.keys(rows[0]).filter((k) => k !== 'id').map((k) => ({ key: k, label: k, r: typeof rows[0][k] === 'number' })) : [];
  const deptPay = departments.map((d) => payroll.filter((p) => p.month === month && employees.find((e) => e.id === p.empId)?.dept === d.id).reduce((s, p) => s + p.net, 0));
  return (
    <>
      <PageHead title="Reports">
        {['Attendance', 'Payroll'].includes(tab) && <input type="month" className="form-control" aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} />}
        <button className="btn btn-primary" onClick={() => downloadCsv(`${tab.toLowerCase()}-report.csv`, rows.map(({ id, ...r }) => r))}>Download CSV</button>
      </PageHead>
      <ul className="nav nav-tabs mb-3">{Object.keys(data).map((t) => <li key={t} className="nav-item"><button className={`nav-link ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button></li>)}</ul>
      <div className="row g-3">
        <div className={tab === 'Payroll' ? 'col-lg-7' : 'col-12'}><div className="panel"><Table rows={rows} cols={cols} empty={`No data for ${monthLabel(month)}.`} /></div></div>
        {tab === 'Payroll' && <div className="col-lg-5"><div className="panel"><h2>Net payroll by department</h2><Bar data={{ labels: departments.map((d) => d.name), datasets: [{ data: deptPay, backgroundColor: palette[0] }] }} options={{ plugins: { legend: { display: false } } }} /></div></div>}
      </div>
    </>
  );
}
