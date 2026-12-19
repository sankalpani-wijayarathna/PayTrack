const BASE = import.meta.env.VITE_API_URL || '/api';
let token = null;
try { token = sessionStorage.getItem('paytrack_token'); } catch { /* storage unavailable */ }

export const getToken = () => token;
export function setToken(t) {
  token = t;
  try { t ? sessionStorage.setItem('paytrack_token', t) : sessionStorage.removeItem('paytrack_token'); } catch { /* ignore */ }
}

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the PayTrack server. Check that the backend is running.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) { const e = new Error(data?.message || 'Request failed.'); e.status = res.status; e.code = data?.code; throw e; }
  return data;
}
