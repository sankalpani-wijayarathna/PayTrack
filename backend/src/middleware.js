import jwt from 'jsonwebtoken';
import { pool } from './db.js';
import { HttpError, h } from './util.js';

export const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) { console.error('JWT_SECRET is missing or too short. Set 32+ random characters in backend/.env'); process.exit(1); }

export const publicUser = (u) => ({ name: u.full_name, email: u.email, role: u.role, empId: u.employee_id || null, mustChange: !!u.must_change_password });

// Loads the user from the database on every request, so deactivated accounts lose access immediately.
export const requireAuth = ({ allowMustChange = false } = {}) => h(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  let payload;
  try { payload = jwt.verify(token, SECRET); } catch { throw new HttpError(401, 'Please sign in again.', 'AUTH'); }
  const [[u]] = await pool.query(
    'SELECT u.*, e.employee_id FROM users u LEFT JOIN employees e ON e.user_id = u.user_id WHERE u.user_id = ?', [payload.uid]);
  if (!u || !u.is_active) throw new HttpError(401, 'Please sign in again.', 'AUTH');
  if (u.must_change_password && !allowMustChange) throw new HttpError(403, 'Choose a new password to continue.', 'PASSWORD_CHANGE_REQUIRED');
  req.user = { id: u.user_id, name: u.full_name, email: u.email, role: u.role, empId: u.employee_id || null, raw: u };
  next();
});
export const admin = (req, res, next) => (req.user.role === 'admin' ? next() : next(new HttpError(403, 'Administrator access required.')));
