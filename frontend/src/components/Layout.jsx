import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useStore } from '../store';
import { useTheme } from '../theme';
import ThemeToggle from './ThemeToggle';
import { Icon } from './Art';

const ADMIN = [['', 'home', 'Dashboard'], ['employees', 'users', 'Employees'], ['departments', 'building', 'Departments'], ['attendance', 'clock', 'Attendance'], ['leave', 'calendar', 'Leave management'], ['payroll', 'coin', 'Payroll'], ['payslips', 'doc', 'Payslips'], ['reports', 'chart', 'Reports']];
const EMP = [['', 'home', 'Dashboard'], ['profile', 'user', 'My profile'], ['my-attendance', 'clock', 'My attendance'], ['my-leave', 'calendar', 'Leave'], ['my-payslips', 'doc', 'My payslips']];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const { notes, markRead, error, clearError, loading } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const key = user.role === 'admin' ? 'admin' : user.empId;
  const mine = notes.filter((n) => n.to === key);
  const unread = mine.filter((n) => !n.read).length;
  const links = user.role === 'admin' ? ADMIN : EMP;
  const signOut = () => { logout(); nav('/'); };

  return (
    <div className="shell">
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark">P</span>PayTrack</div>
        <nav onClick={() => setOpen(false)}>
          {links.map(([to, ic, label]) => <NavLink key={to} end={to === ''} to={`/app/${to}`} className="nav-i"><Icon n={ic} />{label}</NavLink>)}
        </nav>
      </aside>
      <div className="main">
        <header className="top no-print">
          <button className="btn btn-outline-primary btn-sm menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">Menu</button>
          <span className="text-muted d-none d-md-inline">{user.role === 'admin' ? 'HR administration' : 'Employee portal'}</span>
          <div className="d-flex align-items-center gap-3">
            <ThemeToggle />
            <div className="bell">
              <button className="btn btn-outline-primary btn-sm" onClick={() => { setBell(!bell); if (!bell) markRead(key); }} aria-label="Notifications">Notifications</button>
              {unread > 0 && <span className="dot">{unread}</span>}
              {bell && <div className="bell-menu">{mine.length ? mine.slice(0, 6).map((n) => <div key={n.id}>{n.text}<div className="small text-muted p-0 border-0">{n.date}</div></div>) : <div>No notifications.</div>}</div>}
            </div>
            <span className="small fw-semibold d-none d-sm-inline">{user.name}</span>
            <button className="btn btn-primary btn-sm" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <main className="content">
          {error && <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">{error}<button className="btn-close" aria-label="Dismiss" onClick={clearError} /></div>}
          {loading ? <div className="text-muted">Loading…</div> : <Outlet key={theme} />}
        </main>
      </div>
    </div>
  );
}
