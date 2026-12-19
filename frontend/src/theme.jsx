import { createContext, useContext, useEffect, useState } from 'react';
import { Chart } from 'chart.js';

const Ctx = createContext();
export const useTheme = () => useContext(Ctx);
const initial = () => {
  try { const s = localStorage.getItem('paytrack_theme'); if (s) return s; } catch { /* storage unavailable */ }
  return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initial);
  Chart.defaults.color = theme === 'dark' ? '#C9D6F2' : '#4B5563';
  Chart.defaults.borderColor = theme === 'dark' ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)';
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.bsTheme = theme;
    try { localStorage.setItem('paytrack_theme', theme); } catch { /* ignore */ }
  }, [theme]);
  return <Ctx.Provider value={{ theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }}>{children}</Ctx.Provider>;
}
