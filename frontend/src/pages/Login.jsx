import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Icon } from '../components/Art';
import { Field, PasswordInput } from '../components/ui';
import ThemeToggle from '../components/ThemeToggle';

export default function Login() {
  const { user, login } = useAuth();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await login(f.email, f.password); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="login-wrap">
      <div className="login-side">
        <Link to="/" className="brand text-white"><span className="brand-mark">P</span>PayTrack</Link>
        <div><h2>Sign in to your PayTrack account</h2>
          <ul className="checks light"><li><Icon n="check" size={16} />Role-based access for HR and employees</li><li><Icon n="check" size={16} />Attendance, leave and payroll in one record</li><li><Icon n="check" size={16} />Monthly payslips available as PDF</li></ul></div>
        <span className="small opacity-75">Employee and Payroll Management System</span>
      </div>
      <div className="login-form">
        <div className="login-theme"><ThemeToggle /></div>
        <form onSubmit={submit}>
          <h1 className="h3 mb-4">Sign in</h1>
          {err && <div className="alert alert-danger py-2" role="alert">{err}</div>}
          <Field label="Email"><input className="form-control" type="email" required autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Password"><PasswordInput required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
          <button className="btn btn-primary w-100 mb-3" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="small text-muted mb-0">Accounts are created by your HR administrator. If you forgot your password, ask HR to reset it.</p>
        </form>
      </div>
    </div>
  );
}
