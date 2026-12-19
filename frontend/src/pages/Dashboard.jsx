import { Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import { useAuth } from '../auth';
import { useStore } from '../store';
import { Strip, Table, Badge } from '../components/ui';
import { PageHead } from '../components/ui';

const Banner = ({ title, sub }) => (<PageHead title={title}><span className="text-muted">{sub}</span></PageHead>);
import { palette } from '../charts';
import { money, monthLabel, todayStr } from '../data';

function Admin() {
  const { employees, departments, attendance, leaves, payroll, empName } = useStore();
  const active = employees.filter((e) => e.active);
  const present = attendance.filter((a) => a.date === todayStr() && a.status !== 'Absent' && active.some((e) => e.id === a.empId)).length;
  const pending = leaves.filter((l) => l.status === 'Pending');
  const months = [...new Set(payroll.map((p) => p.month))].sort();
  const totals = months.map((m) => payroll.filter((p) => p.month === m).reduce((s, p) => s + p.net, 0));
  const days = [...new Set(attendance.map((a) => a.date))].sort().slice(-7);
  const st = (s) => days.map((d) => attendance.filter((a) => a.date === d && a.status === s).length);
  const counts = departments.map((d) => active.filter((e) => e.dept === d.id).length);
  return (
    <>
      <Banner title="Dashboard" sub={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
      <Strip items={[['Employees', active.length], ['Present today', present], ['Absent today', active.length - present], ['Pending leave', pending.length], [`Payroll ${months.length ? monthLabel(months.at(-1)) : ''}`, money(totals.at(-1))]]} />
      <div className="row g-3">
        <div className="col-lg-7"><div className="panel"><h2>Net payroll by month</h2>
          <Bar data={{ labels: months.map(monthLabel), datasets: [{ label: 'Net payroll (Rs.)', data: totals, backgroundColor: palette }] }} options={{ plugins: { legend: { display: false } } }} /></div></div>
        <div className="col-lg-5"><div className="panel"><h2>Employees by department</h2>
          <Doughnut data={{ labels: departments.map((d) => d.name), datasets: [{ data: counts, backgroundColor: palette }] }} /></div></div>
        <div className="col-12"><div className="panel"><h2>Attendance, last 7 working days</h2>
          <Bar data={{ labels: days.map((d) => d.slice(5)), datasets: [{ label: 'Present', data: st('Present'), backgroundColor: palette[2] }, { label: 'Late', data: st('Late'), backgroundColor: palette[4] }, { label: 'Absent', data: st('Absent'), backgroundColor: palette[5] }] }} options={{ scales: { x: { stacked: true }, y: { stacked: true } } }} /></div></div>
        <div className="col-12"><div className="panel"><div className="d-flex justify-content-between"><h2>Leave waiting for review</h2><Link to="/app/leave">Review all</Link></div>
          <Table rows={pending} empty="No pending requests." cols={[{ key: 'e', label: 'Employee', render: (r) => empName(r.empId) }, { key: 'type', label: 'Type' }, { key: 'start', label: 'From' }, { key: 'end', label: 'To' }]} /></div></div>
      </div>
    </>
  );
}

function Employee() {
  const { user } = useAuth();
  const { attendance, balance, payroll, leaves } = useStore();
  const bal = balance(user.empId);
  const last = payroll.filter((p) => p.empId === user.empId).sort((a, b) => b.month.localeCompare(a.month))[0];
  const mine = attendance.filter((a) => a.empId === user.empId && a.date.startsWith(todayStr().slice(0, 7)));
  const today = attendance.find((a) => a.empId === user.empId && a.date === todayStr());
  return (
    <>
      <Banner title={`Welcome back, ${user.name.split(' ')[0]}`} sub="Your attendance, leave and pay at a glance." />
      <Strip items={[['Today', today ? today.status : 'Not recorded'], ['Present days this month', mine.filter((a) => a.status !== 'Absent').length], ['Annual leave left', bal.Annual], ['Casual leave left', bal.Casual], [last ? `Net pay ${monthLabel(last.month)}` : 'Latest net pay', last ? money(last.net) : '—']]} />
      <div className="panel"><div className="d-flex justify-content-between"><h2>Recent leave requests</h2><Link to="/app/my-leave">Apply for leave</Link></div>
        <Table rows={leaves.filter((l) => l.empId === user.empId).slice(0, 5)} empty="You haven’t requested leave yet." cols={[{ key: 'type', label: 'Type' }, { key: 'start', label: 'From' }, { key: 'end', label: 'To' }, { key: 'status', label: 'Status', render: (r) => <Badge v={r.status} /> }]} /></div>
    </>
  );
}
export default function Dashboard() { return useAuth().user.role === 'admin' ? <Admin /> : <Employee />; }
