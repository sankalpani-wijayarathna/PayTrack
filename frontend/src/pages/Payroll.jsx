import { useState } from 'react';
import { useStore } from '../store';
import { Modal, PageHead, Strip, Table } from '../components/ui';
import { Payslip } from '../components/Payslip';
import { money, monthLabel, todayStr } from '../data';

export default function Payroll() {
  const { payroll, runPayroll, empName } = useStore();
  const [month, setMonth] = useState(todayStr().slice(0, 7));
  const [sel, setSel] = useState(null);
  const rows = payroll.filter((p) => p.month === month);
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
  return (
    <>
      <PageHead title="Payroll">
        <input type="month" className="form-control" aria-label="Payroll month" value={month} onChange={(e) => setMonth(e.target.value)} />
        <button className="btn btn-primary" onClick={() => runPayroll(month)}>{rows.length ? 'Recalculate payroll' : 'Run payroll'}</button>
      </PageHead>
      <Strip items={[['Employees paid', rows.length], ['Gross total', money(sum('gross'))], ['Deductions', money(sum('deductions'))], ['Net total', money(sum('net'))]]} />
      <div className="panel"><Table rows={rows} empty={`No payroll for ${monthLabel(month)}. Select “Run payroll” to calculate it from attendance.`} cols={[
        { key: 'e', label: 'Employee', render: (r) => empName(r.empId) }, { key: 'basic', label: 'Basic', r: 1, render: (r) => money(r.basic) },
        { key: 'al', label: 'Allowances', r: 1, render: (r) => money(r.allowances) }, { key: 'ot', label: 'Overtime', r: 1, render: (r) => money(r.overtime) },
        { key: 'g', label: 'Gross', r: 1, render: (r) => money(r.gross) }, { key: 'd', label: 'Deductions', r: 1, render: (r) => money(r.deductions) },
        { key: 'n', label: 'Net', r: 1, render: (r) => <strong>{money(r.net)}</strong> },
        { key: 'a', label: '', render: (r) => <button className="btn btn-outline-primary btn-sm" onClick={() => setSel(r)}>Payslip</button> },
      ]} /></div>
      {sel && <Modal title="Payslip" onClose={() => setSel(null)}><Payslip p={sel} /><div className="mt-3 text-end no-print"><button className="btn btn-primary" onClick={() => window.print()}>Download as PDF</button></div></Modal>}
    </>
  );
}
