import { useTheme } from '../theme';

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return <button type="button" className="btn btn-outline-primary btn-sm" onClick={toggle} aria-label={`Switch to ${next} mode`}>{next === 'dark' ? 'Dark mode' : 'Light mode'}</button>;
}
