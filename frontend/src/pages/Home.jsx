import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { Icon, Mockup } from '../components/Art';
import ThemeToggle from '../components/ThemeToggle';

const MODULES = [
  ['lock', 'Access control', 'Separate administrator and employee roles, each with its own permissions.', 'navy'],
  ['users', 'Employee records', 'Profiles, departments, positions and active status in one register.', 'orange'],
  ['clock', 'Attendance', 'Daily check-in and check-out, working hours and overtime.', 'sky'],
  ['calendar', 'Leave management', 'Leave requests, balances and approvals with a full history.', 'green'],
  ['coin', 'Payroll', 'Basic pay, allowances, overtime and deductions through to net salary.', 'yellow'],
  ['doc', 'Payslips', 'A monthly payslip for every employee, available as PDF.', 'purple'],
  ['chart', 'Reports and dashboard', 'Headcount, attendance, payroll and leave summaries.', 'red'],
  ['bell', 'Notifications', 'Leave decisions, new payslips and pending requests.', 'gray'],
];

export default function Home() {
  const { user } = useAuth();
  const to = user ? '/app' : '/login';
  return (
    <>
      <header className="pub-nav">
        <span className="brand"><span className="brand-mark">P</span>PayTrack</span>
        <span className="d-flex align-items-center gap-2 flex-wrap justify-content-end">
          <ThemeToggle />
          <Link className="btn btn-primary btn-sm" to={to}>{user ? 'Open dashboard' : 'Sign in'}</Link>
        </span>
      </header>
      <section className="hero">
        <div>
          <h1>Employee and payroll management for your organisation</h1>
          <p>Manage employee records, attendance and leave, then run monthly payroll and issue payslips from a single system.</p>
          <div className="d-flex gap-2 flex-wrap mb-4">
            <Link className="btn btn-primary btn-lg" to={to}>{user ? 'Open dashboard' : 'Sign in'}</Link>
          </div>
          <ul className="checks"><li><Icon n="check" size={16} />Role-based access for HR and employees</li><li><Icon n="check" size={16} />Payroll calculated from attendance</li><li><Icon n="check" size={16} />Payslips available as PDF</li></ul>
        </div>
        <Mockup />
      </section>
      <section className="modules">
        <h2 className="sec-title">Everything HR needs in one place</h2>
        <div className="mod-grid">{MODULES.map(([i, t, d, c]) => (
          <div key={t} className="mod"><span className={`mod-i ic-${c}`}><Icon n={i} size={22} /></span><h3>{t}</h3><p>{d}</p></div>))}</div>
      </section>
      <section className="payband">
        <div className="payband-text"><h2>Payroll that adds up</h2>
          <p>Gross salary is basic pay plus allowances and overtime. Net salary is gross salary minus deductions. PayTrack applies the same rules to every employee, every month.</p></div>
        <div className="slip" aria-label="Sample payslip">
          <h3 className="h6 mb-2">Sample payslip</h3>
          <table><tbody>
            <tr><td>Basic salary</td><td className="num">Rs. 60,000</td></tr>
            <tr><td>Transport allowance</td><td className="num">Rs. 5,000</td></tr>
            <tr><td>Other allowance</td><td className="num">Rs. 3,000</td></tr>
            <tr><td>Overtime</td><td className="num">Rs. 2,000</td></tr>
            <tr className="sub"><td>Gross salary</td><td className="num">Rs. 70,000</td></tr>
            <tr><td>Deductions</td><td className="num">− Rs. 5,000</td></tr>
            <tr className="total"><td>Net salary</td><td className="num">Rs. 65,000</td></tr>
          </tbody></table>
        </div>
      </section>
      <section className="cta"><div><h2>Ready to get started?</h2><p>Sign in with the account your HR administrator created for you.</p></div>
        <Link className="btn btn-orange btn-lg" to={to}>{user ? 'Open dashboard' : 'Sign in'}</Link></section>
      <footer className="pub-foot">PayTrack – Employee and Payroll Management System</footer>
    </>
  );
}
