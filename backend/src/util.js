import crypto from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}
export const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
export const tempPassword = (n = 12) => Array.from({ length: n }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');

export const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
export const isTime = (s) => s === '' || s == null || /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export const isMonth = (s) => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
export function text(v, max, label, required = true) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s && required) throw new HttpError(400, `${label} is required.`);
  if (s.length > max) throw new HttpError(400, `${label} must be ${max} characters or fewer.`);
  return s || null;
}
export function money(v, label) {
  const n = Number(v ?? 0);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw new HttpError(400, `${label} must be a number between 0 and 10,000,000.`);
  return Math.round(n * 100) / 100;
}
