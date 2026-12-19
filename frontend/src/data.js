// Formatting and date helpers shared by the pages. All business data comes from the API.
export const todayStr = () => new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
export const money = (n) => 'Rs. ' + Math.round(n || 0).toLocaleString('en-LK');
export const monthLabel = (m) => new Date(m + '-01').toLocaleString('en', { month: 'long', year: 'numeric' });
export const ENTITLEMENT = { Annual: 14, Casual: 7, Medical: 7 };

export const hoursBetween = (a, b) => {
  if (!a || !b) return 0;
  const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number);
  return Math.max(0, (h2 * 60 + m2 - (h1 * 60 + m1)) / 60);
};
export const leaveDays = (s, e) => Math.round((new Date(e) - new Date(s)) / 864e5) + 1;
