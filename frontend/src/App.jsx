import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import ForcePassword from './pages/ForcePassword';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Departments from './pages/Departments';
import Attendance from './pages/Attendance';
import { LeaveAdmin, MyLeave } from './pages/Leave';
import Payroll from './pages/Payroll';
import Reports from './pages/Reports';
import { Payslips, MyPayslips } from './pages/Payslips';
import { Profile, MyAttendance } from './pages/Me';

const Gate = ({ role, children }) => {
  const { user, ready } = useAuth();
  if (!ready) return <div className="p-5 text-center text-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChange) return <ForcePassword />;
  return role && user.role !== role ? <Navigate to="/app" replace /> : children;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<Gate><Layout /></Gate>}>
        <Route index element={<Dashboard />} />
        <Route path="employees" element={<Gate role="admin"><Employees /></Gate>} />
        <Route path="departments" element={<Gate role="admin"><Departments /></Gate>} />
        <Route path="attendance" element={<Gate role="admin"><Attendance /></Gate>} />
        <Route path="leave" element={<Gate role="admin"><LeaveAdmin /></Gate>} />
        <Route path="payroll" element={<Gate role="admin"><Payroll /></Gate>} />
        <Route path="payslips" element={<Gate role="admin"><Payslips /></Gate>} />
        <Route path="reports" element={<Gate role="admin"><Reports /></Gate>} />
        <Route path="profile" element={<Gate role="employee"><Profile /></Gate>} />
        <Route path="my-attendance" element={<Gate role="employee"><MyAttendance /></Gate>} />
        <Route path="my-leave" element={<Gate role="employee"><MyLeave /></Gate>} />
        <Route path="my-payslips" element={<Gate role="employee"><MyPayslips /></Gate>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
