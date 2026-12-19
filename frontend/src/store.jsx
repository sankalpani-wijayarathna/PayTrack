import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { useAuth } from './auth';
import { ENTITLEMENT, leaveDays } from './data';

const Ctx = createContext();
export const useStore = () => useContext(Ctx);
const EMPTY = { employees: [], departments: [], attendance: [], leaves: [], payroll: [], notes: [] };

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(async () => setData(await api('/bootstrap')), []);

  useEffect(() => {
    if (user && !user.mustChange) {
      setLoading(true);
      reload().catch((e) => setError(e.message)).finally(() => setLoading(false));
    } else setData(EMPTY);
  }, [user?.email, user?.mustChange, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  // Run an API call, then refresh the data. Errors are shown in the app instead of being lost.
  const run = async (fn) => {
    setError('');
    try { const r = await fn(); await reload(); return r ?? true; } catch (e) { setError(e.message); return null; }
  };
  const post = (path, body) => api(path, { method: 'POST', body });

  const api_ = {
    ...data, loading, error, clearError: () => setError(''),
    deptName: (id) => data.departments.find((d) => d.id === id)?.name || '—',
    empName: (id) => data.employees.find((e) => e.id === id)?.name || id,
    saveEmployee: (e) => run(() => (e.id ? api(`/employees/${e.id}`, { method: 'PUT', body: e }) : post('/employees', e))),
    toggleActive: (id) => run(() => post(`/employees/${id}/toggle`)),
    resetPassword: (id) => run(() => post(`/employees/${id}/reset-password`)),
    saveDepartment: (name) => run(() => post('/departments', { name })),
    removeDepartment: (id) => run(() => api(`/departments/${id}`, { method: 'DELETE' })),
    saveAttendance: (rec) => run(() => api('/attendance', { method: 'PUT', body: rec })),
    applyLeave: (l) => run(() => post('/leaves', l)),
    decideLeave: (id, status) => run(() => api(`/leaves/${id}`, { method: 'PUT', body: { status } })),
    runPayroll: (month) => run(() => post('/payroll/run', { month })),
    balance: (empId) => {
      const year = String(new Date().getFullYear());
      return Object.fromEntries(Object.entries(ENTITLEMENT).map(([t, n]) => [t, n - data.leaves
        .filter((l) => l.empId === empId && l.type === t && l.status === 'Approved' && l.start.startsWith(year))
        .reduce((s, l) => s + leaveDays(l.start, l.end), 0)]));
    },
    markRead: () => {
      setData((d) => ({ ...d, notes: d.notes.map((n) => ({ ...n, read: true })) }));
      post('/notifications/read').catch(() => {});
    },
  };
  return <Ctx.Provider value={api_}>{children}</Ctx.Provider>;
}
