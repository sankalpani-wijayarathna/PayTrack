import { useState } from 'react';
import { useStore } from '../store';
import { Avatar, Badge, Field, Modal, PageHead, Table } from '../components/ui';
import { money } from '../data';

const blank = { name: '', email: '', phone: '', dept: '', position: '', joined: '', basic: 0, transport: 0, other: 0, otherDed: 0 };

export default function Employees() {
  const { employees, departments, deptName, saveEmployee, toggleActive, resetPassword } = useStore();
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(null);
  const [creds, setCreds] = useState(null);
  const rows = employees.filter((e) => (e.name + e.id + e.position + deptName(e.dept)).toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });
  const input = (k, label, type = 'text') => <Field label={label}><input className="form-control" type={type} required={['name', 'email', 'basic', 'joined'].includes(k)} value={edit[k] ?? ''} onChange={set(k)} /></Field>;
  const isNew = edit && !edit.id;
  const save = async (e) => {
    e.preventDefault();
    const r = await saveEmployee(edit);
    if (!r) return;
    setEdit(null);
    if (r.tempPassword) setCreds({ ...r, name: edit.name, created: true });
  };
  const reset = async (emp) => {
    if (!window.confirm(`Reset the password for ${emp.name}? Their current password will stop working.`)) return;
    const r = await resetPassword(emp.id);
    if (r?.tempPassword) setCreds({ ...r, name: emp.name });
  };
  return (
    <>
      <PageHead title="Employees">
        <input className="form-control" style={{ width: 240 }} placeholder="Search by name, ID or position" aria-label="Search employees" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-primary" disabled={!departments.length} onClick={() => setEdit({ ...blank, dept: departments[0]?.id })}>Add employee</button>
      </PageHead>
      {!departments.length && <div className="alert alert-secondary">Add a department first, then you can add employees.</div>}
      <div className="panel"><Table rows={rows} empty="No employees match your search." cols={[
        { key: 'id', label: 'ID' }, { key: 'name', label: 'Name', render: (e) => <Avatar name={e.name} /> }, { key: 'email', label: 'Login email' },
        { key: 'dept', label: 'Department', render: (e) => deptName(e.dept) }, { key: 'position', label: 'Position' },
        { key: 'basic', label: 'Basic salary', r: 1, render: (e) => money(e.basic) },
        { key: 'active', label: 'Status', render: (e) => <Badge v={e.active ? 'ok' : 'off'} /> },
        { key: 'a', label: '', render: (e) => <span className="d-flex gap-2"><button className="btn btn-outline-primary btn-sm" onClick={() => setEdit(e)}>Edit</button>
          <button className="btn btn-outline-primary btn-sm" onClick={() => reset(e)}>Reset password</button>
          <button className="btn btn-outline-primary btn-sm" onClick={() => toggleActive(e.id)}>{e.active ? 'Deactivate' : 'Activate'}</button></span> },
      ]} /></div>
      {edit && <Modal title={edit.id ? `Edit ${edit.name}` : 'Add employee'} onClose={() => setEdit(null)}>
        <form onSubmit={save}>
          {isNew && <p className="small text-muted">A PayTrack login is created automatically using the email below. A temporary password is shown once after you save.</p>}
          <div className="row"><div className="col-sm-6">{input('name', 'Full name')}</div><div className="col-sm-6">{input('email', 'Email (login)', 'email')}</div>
            <div className="col-sm-6">{input('phone', 'Phone number')}</div>
            <div className="col-sm-6"><Field label="Department"><select className="form-select" value={edit.dept} onChange={set('dept')}>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field></div>
            <div className="col-sm-6">{input('position', 'Job position')}</div><div className="col-sm-6">{input('joined', 'Joining date', 'date')}</div>
            <div className="col-sm-6">{input('basic', 'Basic salary (Rs.)', 'number')}</div><div className="col-sm-6">{input('transport', 'Transport allowance', 'number')}</div>
            <div className="col-sm-6">{input('other', 'Other allowance', 'number')}</div><div className="col-sm-6">{input('otherDed', 'Other deductions', 'number')}</div></div>
          <div className="text-end"><button type="button" className="btn btn-outline-primary me-2" onClick={() => setEdit(null)}>Cancel</button><button className="btn btn-primary">{isNew ? 'Create employee and account' : 'Save changes'}</button></div>
        </form>
      </Modal>}
      {creds && <Modal title={creds.created ? 'Employee account created' : 'Password reset'} onClose={() => setCreds(null)}>
        <p>Give these sign-in details to <strong>{creds.name}</strong>. This password is shown only once; they will be asked to choose their own at first sign-in.</p>
        <table className="tbl mb-3"><tbody><tr><th>Email</th><td>{creds.email}</td></tr><tr><th>Temporary password</th><td><code className="fs-6">{creds.tempPassword}</code></td></tr></tbody></table>
        <div className="text-end"><button className="btn btn-outline-primary me-2" onClick={() => navigator.clipboard?.writeText(`Email: ${creds.email}\nTemporary password: ${creds.tempPassword}`)}>Copy details</button><button className="btn btn-primary" onClick={() => setCreds(null)}>Done</button></div>
      </Modal>}
    </>
  );
}
