import { useState } from 'react';
export function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input {...props} className="form-control" type={show ? 'text' : 'password'} />
      <button type="button" className="pw-btn" aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
    </div>
  );
}
export const Strip = ({ items }) => (
  <div className="strip">{items.map(([l, v], i) => <div key={l} className={`t${i % 5}`}><div className="v">{v}</div><div className="l">{l}</div></div>)}</div>
);
const AV = ['#FF8A3D', '#3BA7E0', '#2FB67C', '#7C5CD6', '#E5484D', '#F7C531'];
export const Avatar = ({ name }) => (
  <span className="d-inline-flex align-items-center gap-2"><span className="avatar" style={{ background: AV[name.charCodeAt(0) % AV.length], color: name.charCodeAt(0) % 6 === 5 ? '#1B2A5C' : '#fff' }}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>{name}</span>
);
export const PageHead = ({ title, children }) => (
  <div className="page-head"><h1>{title}</h1><div className="d-flex gap-2 flex-wrap align-items-center">{children}</div></div>
);
export const Badge = ({ v }) => <span className={`badge-s s-${v}`}>{v}</span>;
export function Table({ cols, rows, empty = 'Nothing here yet.' }) {
  return (
    <div className="wrap-x">
      <table className="tbl">
        <thead><tr>{cols.map((c) => <th key={c.key} className={c.r ? 'r' : ''}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id || i}>{cols.map((c) => <td key={c.key} className={c.r ? 'r num' : ''}>{c.render ? c.render(row) : row[c.key]}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <div className="empty">{empty}</div>}
    </div>
  );
}
export const Modal = ({ title, onClose, children }) => (
  <div className="epms-modal" onClick={onClose}>
    <div className="epms-modal-box" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
      <div className="d-flex justify-content-between align-items-start mb-3"><h2 className="h5 m-0">{title}</h2><button className="btn-close no-print" aria-label="Close" onClick={onClose} /></div>
      {children}
    </div>
  </div>
);
export const Field = ({ label, children }) => (<label className="d-block mb-3"><span className="form-label small fw-semibold">{label}</span>{children}</label>);
export function downloadCsv(name, rows) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => `"${String(r[k]).replace(/"/g, '""')}"`).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name; a.click();
}
