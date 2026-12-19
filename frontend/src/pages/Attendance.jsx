import { useState } from 'react';
import { useStore } from '../store';
import { Badge, PageHead, Table } from '../components/ui';
import { hoursBetween, todayStr } from '../data';

function Row({ e, date, rec, save }) {
  const [s, setS] = useState({ in: rec?.in || '', out: rec?.out || '', status: rec?.status || 'Present' });
  const h = hoursBetween(s.in, s.out);
  return (
    <tr>
      <td>{e.name}</td>
      <td><input type="time" className="form-control form-control-sm" aria-label="Check-in" value={s.in} onChange={(x) => setS({ ...s, in: x.target.value })} /></td>
      <td><input type="time" className="form-control form-control-sm" aria-label="Check-out" value={s.out} onChange={(x) => setS({ ...s, out: x.target.value })} /></td>
      <td><select className="form-select form-select-sm" value={s.status} onChange={(x) => setS({ ...s, status: x.target.value })}>{['Present', 'Late', 'Absent'].map((v) => <option key={v}>{v}</option>)}</select></td>
      <td className="num">{h.toFixed(1)} h{h > 8 ? ` (+${(h - 8).toFixed(1)} OT)` : ''}</td>
      <td><button className="btn btn-primary btn-sm" onClick={() => save({ id: `${e.id}-${date}`, empId: e.id, date, ...s })}>Save</button></td>
    </tr>
  );
}

export default function Attendance() {
  const { employees, attendance, saveAttendance } = useStore();
  const [date, setDate] = useState(todayStr());
  const active = employees.filter((e) => e.active);
  return (
    <>
      <PageHead title="Attendance"><input type="date" className="form-control" aria-label="Date" value={date} onChange={(e) => setDate(e.target.value)} /></PageHead>
      <div className="panel wrap-x">
        <table className="tbl"><thead><tr>{['Employee', 'Check-in', 'Check-out', 'Status', 'Hours', ''].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{active.map((e) => <Row key={e.id + date + (attendance.find((a) => a.id === `${e.id}-${date}`)?.status || '')} e={e} date={date} rec={attendance.find((a) => a.id === `${e.id}-${date}`)} save={saveAttendance} />)}</tbody></table>
      </div>
    </>
  );
}
