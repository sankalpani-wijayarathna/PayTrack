import { pool } from './db.js';

export async function loadSettings(conn = pool) {
  const [rows] = await conn.query('SELECT name, value FROM settings');
  return Object.fromEntries(rows.map((r) => [r.name, Number(r.value)]));
}

// Same rules as the spec: Gross = Basic + Allowances + Overtime; Net = Gross − Deductions.
export function calcPayroll(emp, otHours, s) {
  const basic = Number(emp.basic), transport = Number(emp.transport), other = Number(emp.other), otherDed = Number(emp.otherDed);
  const overtime = Math.round(otHours * (basic / s.ot_divisor) * s.ot_multiplier);
  const gross = basic + transport + other + overtime;
  const epf = Math.round(basic * s.epf_rate);
  const deductions = epf + otherDed;
  return { basic, transport, other, otHours, overtime, gross, epf, otherDed, deductions, net: gross - deductions };
}
