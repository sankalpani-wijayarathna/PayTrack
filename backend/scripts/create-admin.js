// Creates (or resets) an administrator account.
//   npm run create-admin -- --email you@company.com --name "Your Name"            (prints a temporary password)
//   npm run create-admin -- --email you@company.com --name "Your Name" --password "your-own-password"
//   npm run create-admin -- --email you@company.com --reset                        (reset an admin's password)
import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { pool } from '../src/db.js';

const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : undefined; };
const email = (arg('email') || '').trim().toLowerCase();
const name = arg('name');
const reset = process.argv.includes('--reset');
if (!/^\S+@\S+\.\S+$/.test(email)) { console.error('Provide a valid --email.'); process.exit(1); }

let password = arg('password');
const generated = !password;
if (generated) password = crypto.randomBytes(12).toString('base64url');
if (password.length < 8) { console.error('Password must have at least 8 characters.'); process.exit(1); }
const hash = await bcrypt.hash(password, 12);

const [[existing]] = await pool.query('SELECT user_id, role FROM users WHERE email = ?', [email]);
if (existing && !reset) { console.error('That email already has an account. Use --reset to set a new password for an admin.'); process.exit(1); }
if (existing) {
  if (existing.role !== 'admin') { console.error('That account is not an administrator.'); process.exit(1); }
  await pool.query('UPDATE users SET password_hash = ?, must_change_password = ?, is_active = 1 WHERE user_id = ?', [hash, generated ? 1 : 0, existing.user_id]);
  console.log('Administrator password reset.');
} else {
  if (!name) { console.error('Provide --name "Full Name" for a new admin.'); process.exit(1); }
  await pool.query('INSERT INTO users (email, full_name, password_hash, role, must_change_password) VALUES (?, ?, ?, ?, ?)', [email, name, hash, 'admin', generated ? 1 : 0]);
  console.log('Administrator created.');
}
console.log(`Sign in at the PayTrack login page with:\n  Email:    ${email}`);
if (generated) console.log(`  Password: ${password}\n(Temporary. You will be asked to choose a new password at first sign-in. This is shown only once.)`);
await pool.end();
