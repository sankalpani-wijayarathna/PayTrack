import { Modal, Table } from './ui';
import { useState } from 'react';
import { useStore } from '../store';
import { money, monthLabel } from '../data';

export function Payslip({ p }) {
  const { employees, deptName } = useStore();
  const e = employees.find((x) => x.id === p.empId);
  if (!e) return null;
  const R = ([a, b, bold]) => <tr key={a} className={bold ? 'fw-semibold' : ''}><td>{a}</td><td className="num">{b}</td></tr>;
  return (
    <div className="payslip">
      <h2>Payslip – {monthLabel(p.month)}</h2>
      <p className="text-muted small">{e.name} · {e.id} · {e.position}, {deptName(e.dept)}</p>
      <table><tbody>
        {R(['Basic salary', money(p.basic)])}{R(['Transport allowance', money(p.transport)])}{R(['Other allowance', money(p.other)])}
        {R([`Overtime (${p.otHours} h)`, money(p.overtime)])}{R(['Gross salary', money(p.gross), 1])}
        {R(['EPF (employee)', '− ' + money(p.epf)])}{R(['Other deductions', '− ' + money(p.otherDed)])}{R(['Total deductions', '− ' + money(p.deductions), 1])}
        <tr className="net"><td>Net salary</td><td className="num">{money(p.net)}</td></tr>
      </tbody></table>
    </div>
  );
}

export function PayslipList({ records }) {
  const { empName } = useStore();
  const [sel, setSel] = useState(null);
  const rows = [...records].sort((a, b) => b.month.localeCompare(a.month));
  return (
    <>
      <div className="panel"><Table rows={rows} empty="No payslips have been generated yet." cols={[
        { key: 'month', label: 'Month', render: (r) => monthLabel(r.month) },
        { key: 'emp', label: 'Employee', render: (r) => empName(r.empId) },
        { key: 'gross', label: 'Gross', r: 1, render: (r) => money(r.gross) },
        { key: 'net', label: 'Net', r: 1, render: (r) => money(r.net) },
        { key: 'a', label: '', render: (r) => <button className="btn btn-outline-primary btn-sm" onClick={() => setSel(r)}>View</button> },
      ]} /></div>
      {sel && <Modal title="Payslip" onClose={() => setSel(null)}>
        <Payslip p={sel} />
        <div className="mt-3 text-end no-print"><button className="btn btn-primary" onClick={() => window.print()}>Download as PDF</button></div>
      </Modal>}
    </>
  );
}
