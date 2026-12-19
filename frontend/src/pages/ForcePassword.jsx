import { useState } from 'react';
import { useAuth } from '../auth';
import { Field, PasswordInput } from '../components/ui';
import ThemeToggle from '../components/ThemeToggle';

export default function ForcePassword() {
  const { user, changePassword, logout } = useAuth();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (f.next.length < 8) return setErr('New password must have at least 8 characters.');
    if (f.next !== f.confirm) return setErr('The two new passwords don’t match.');
    setBusy(true);
    try { await changePassword(f.current, f.next); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="login-form" style={{ minHeight: '100vh' }}>
      <div className="login-theme"><ThemeToggle /></div>
      <form onSubmit={submit}>
        <h1 className="h3 mb-1">Choose a new password</h1>
        <p className="text-muted small mb-3">Welcome, {user.name}. You signed in with a temporary password, so please set your own before continuing.</p>
        {err && <div className="alert alert-danger py-2" role="alert">{err}</div>}
        <Field label="Temporary password"><PasswordInput required autoComplete="current-password" value={f.current} onChange={set('current')} /></Field>
        <Field label="New password (8+ characters)"><PasswordInput required autoComplete="new-password" value={f.next} onChange={set('next')} /></Field>
        <Field label="Confirm new password"><PasswordInput required autoComplete="new-password" value={f.confirm} onChange={set('confirm')} /></Field>
        <button className="btn btn-primary w-100 mb-2" disabled={busy}>{busy ? 'Saving…' : 'Save password and continue'}</button>
        <button type="button" className="btn btn-link w-100" onClick={logout}>Sign out</button>
      </form>
    </div>
  );
}
