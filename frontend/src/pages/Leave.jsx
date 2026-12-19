import { useState } from 'react';
import { useAuth } from '../auth';
import { useStore } from '../store';
import { Badge, Field, PageHead, Strip, Table } from '../components/ui';
import { ENTITLEMENT, leaveDays, todayStr } from '../data';

export function LeaveAdmin() {
  const { leaves, empName, decideLeave } = useStore();
  const rows = [...leaves].sort((a, b) => (a.status === 'Pending' ? -1 : 1) - (b.status === 'Pending' ? -1 : 1));
  return (
    <>
      <PageHead title="Leave management" />
      <div className="panel"><Table rows={rows} cols={[
        { key: 'e', label: 'Employee', render: (l) => empName(l.empId) }, { key: 'type', label: 'Type' },
        { key: 'p', label: 'Dates', render: (l) => `${l.start} to ${l.end} (${leaveDays(l.start, l.end)} d)` }, { key: 'reason', label: 'Reason' },
        { key: 's', label: 'Status', render: (l) => <Badge v={l.status} /> },
        { key: 'a', label: '', render: (l) => l.status === 'Pending' && <span className="d-flex gap-2"><button className="btn btn-primary btn-sm" onClick={() => decideLeave(l.id, 'Approved')}>Approve</button><button className="btn btn-outline-primary btn-sm" onClick={() => decideLeave(l.id, 'Rejected')}>Reject</button></span> },
      ]} /></div>
    </>
  );
}

export function MyLeave() {
  const { user } = useAuth();
  const { leaves, balance, applyLeave } = useStore();
  const [f, setF] = useState({ type: 'Annual', start: todayStr(), end: todayStr(), reason: '' });
  const [msg, setMsg] = useState('');
  const bal = balance(user.empId);
  const days = leaveDays(f.start, f.end);
  const submit = async (e) => {
    e.preventDefault();
    if (days < 1) return setMsg('End date must be on or after the start date.');
    if (days > bal[f.type]) return setMsg(`You have ${bal[f.type]} ${f.type.toLowerCase()} days left, but requested ${days}.`);
    const ok = await applyLeave({ ...f, empId: user.empId });
    if (ok) { setMsg('Leave request sent to HR.'); setF({ ...f, reason: '' }); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <PageHead title="Leave" />
      <Strip items={Object.keys(ENTITLEMENT).map((t) => [`${t} days left`, `${bal[t]} / ${ENTITLEMENT[t]}`])} />
      <div className="row g-3">
        <div className="col-lg-4"><form className="panel" onSubmit={submit}><h2>Apply for leave</h2>
          {msg && <div className="alert alert-secondary py-2" role="status">{msg}</div>}
          <Field label="Leave type"><select className="form-select" value={f.type} onChange={set('type')}>{Object.keys(ENTITLEMENT).map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="From"><input type="date" className="form-control" required value={f.start} onChange={set('start')} /></Field>
          <Field label="To"><input type="date" className="form-control" required value={f.end} onChange={set('end')} /></Field>
          <Field label="Reason"><textarea className="form-control" rows="2" required value={f.reason} onChange={set('reason')} /></Field>
          <button className="btn btn-primary">Send request</button></form></div>
        <div className="col-lg-8"><div className="panel"><h2>My leave history</h2><Table rows={leaves.filter((l) => l.empId === user.empId)} empty="No leave requests yet." cols={[
          { key: 'type', label: 'Type' }, { key: 'start', label: 'From' }, { key: 'end', label: 'To' }, { key: 'reason', label: 'Reason' }, { key: 's', label: 'Status', render: (l) => <Badge v={l.status} /> }]} /></div></div>
      </div>
    </>
  );
}
