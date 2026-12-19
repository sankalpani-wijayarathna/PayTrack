import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { pool } from '../db.js';
import { HttpError, h } from '../util.js';
import { SECRET, publicUser, requireAuth } from '../middleware.js';

const r = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' } });
const DUMMY = bcrypt.hashSync('not-a-real-password', 10); // keeps timing similar when the email is unknown

r.post('/login', limiter, h(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') throw new HttpError(400, 'Enter your email and password.');
  const [[u]] = await pool.query('SELECT u.*, e.employee_id FROM users u LEFT JOIN employees e ON e.user_id = u.user_id WHERE u.email = ?', [email.trim().toLowerCase()]);
  const ok = await bcrypt.compare(password, u ? u.password_hash : DUMMY);
  if (!u || !ok || !u.is_active) throw new HttpError(401, 'Email or password is incorrect.');
  res.json({ token: jwt.sign({ uid: u.user_id }, SECRET, { expiresIn: '12h' }), user: publicUser(u) });
}));

r.get('/me', requireAuth({ allowMustChange: true }), (req, res) => res.json({ user: publicUser(req.user.raw) }));

r.post('/change-password', requireAuth({ allowMustChange: true }), h(async (req, res) => {
  const { current, next } = req.body || {};
  if (typeof current !== 'string' || typeof next !== 'string') throw new HttpError(400, 'Enter your current and new password.');
  if (next.length < 8 || next.length > 100) throw new HttpError(400, 'New password must have 8 to 100 characters.');
  if (next === current) throw new HttpError(400, 'Choose a password different from the current one.');
  if (!(await bcrypt.compare(current, req.user.raw.password_hash))) throw new HttpError(400, 'Current password is incorrect.');
  await pool.query('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE user_id = ?', [await bcrypt.hash(next, 12), req.user.id]);
  res.json({ ok: true });
}));

export default r;
