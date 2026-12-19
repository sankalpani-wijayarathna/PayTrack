import { useState } from 'react';
import { useAuth } from '../auth';
import { useStore } from '../store';
import { Badge, Field, PasswordInput, PageHead, Table } from '../components/ui';
import { hoursBetween, money, todayStr } from '../data';

export function Profile() {
  const { user, changePassword } = useAuth();
  const { employees, deptName } = useStore();
  const e = employees.find((x) => x.id === user.empId);
  const [pw, setPw] = useState({ a: '', b: '' });
  const [msg, setMsg] = useState('');
  if (!e) return <div className="text-muted">Loading…</div>;
  const submit = async (x) => {
    x.preventDefault();
    if (pw.b.length < 8) return setMsg('New password must have at least 8 characters.');
    try { await changePassword(pw.a, pw.b); setMsg('Password updated.'); setPw({ a: '', b: '' }); } catch (err) { setMsg(err.message); }
  };
  const rows = [['Employee ID', e.id], ['Email', e.email], ['Phone', e.phone], ['Department', deptName(e.dept)], ['Position', e.position], ['Joined', e.joined], ['Basic salary', money(e.basic)]];
  return (
    <>
      <PageHead title="My profile" />
      <div className="row g-3">
        <div className="col-lg-7"><div className="panel"><h2>{e.name}</h2><table className="tbl"><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table></div></div>
        <div className="col-lg-5"><form className="panel" onSubmit={submit}>
          <h2>Change password</h2>{msg && <div className="alert alert-secondary py-2" role="status">{msg}</div>}
          <Field label="Current password"><PasswordInput required value={pw.a} onChange={(x) => setPw({ ...pw, a: x.target.value })} autoComplete="current-password" /></Field>
          <Field label="New password"><PasswordInput required value={pw.b} onChange={(x) => setPw({ ...pw, b: x.target.value })} autoComplete="new-password" /></Field>
          <button className="btn btn-primary">Update password</button></form></div>
      </div>
    </>
  );
}

export function MyAttendance() {
  const { user } = useAuth();
  const { attendance } = useStore();
  const [month, setMonth] = useState(todayStr().slice(0, 7));
  const rows = attendance.filter((a) => a.empId === user.empId && a.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHead title="My attendance"><input type="month" className="form-control" aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} /></PageHead>
      <div className="panel"><Table rows={rows} empty="No attendance recorded for this month." cols={[
        { key: 'date', label: 'Date' }, { key: 'in', label: 'Check-in' }, { key: 'out', label: 'Check-out' },
        { key: 'h', label: 'Hours', r: 1, render: (a) => hoursBetween(a.in, a.out).toFixed(1) }, { key: 's', label: 'Status', render: (a) => <Badge v={a.status} /> }]} /></div>
    </>
  );
}
