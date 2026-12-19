import { useState } from 'react';
import { useStore } from '../store';
import { PageHead, Table } from '../components/ui';

export default function Departments() {
  const { departments, employees, saveDepartment, removeDepartment } = useStore();
  const [name, setName] = useState('');
  const count = (id) => employees.filter((e) => e.dept === id && e.active).length;
  return (
    <>
      <PageHead title="Departments" />
      <div className="row g-3">
        <div className="col-lg-8"><div className="panel"><Table rows={departments} cols={[
          { key: 'name', label: 'Department' }, { key: 'n', label: 'Active employees', r: 1, render: (d) => count(d.id) },
          { key: 'a', label: '', render: (d) => <button className="btn btn-outline-primary btn-sm" disabled={count(d.id) > 0} title={count(d.id) ? 'Move employees out first' : ''} onClick={() => removeDepartment(d.id)}>Delete</button> },
        ]} /></div></div>
        <div className="col-lg-4"><form className="panel" onSubmit={(e) => { e.preventDefault(); saveDepartment(name.trim()); setName(''); }}>
          <h2>Add department</h2>
          <input className="form-control mb-3" required placeholder="e.g. Marketing" aria-label="Department name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-primary">Add department</button></form></div>
      </div>
    </>
  );
}
