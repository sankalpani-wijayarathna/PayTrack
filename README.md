# PayTrack – Employee & Payroll Management System

A web system for managing employees, attendance, leave, monthly payroll and payslips.

- **Frontend:** React + Vite + Bootstrap + Chart.js (`frontend/`)
- **Backend:** Node.js + Express REST API (`backend/`)
- **Database:** MySQL 8+ or MariaDB (XAMPP works)

## Requirements

1. **Node.js 18 or newer** – https://nodejs.org
2. **A MySQL server** – either
   - **XAMPP** (easiest on Windows/Mac): open the XAMPP Control Panel and start **MySQL** (Apache is not needed), or
   - a standalone MySQL 8+ installation.

The backend was tested against MySQL 9. MariaDB (as in XAMPP) uses the same SQL, but if you see a database error, please report it.

## Quick start

### 1. Backend

Open a terminal in the `backend` folder.

```bash
npm install
```

Create your settings file:

- Windows (Command Prompt): `copy .env.example .env`
- Windows (PowerShell), Mac, Linux: `cp .env.example .env`

Open `.env` in a text editor and set:

| Setting | What to put |
|---|---|
| `DB_HOST`, `DB_PORT` | `localhost` and `3306` (use the port shown in XAMPP if different, e.g. `3307`) |
| `DB_USER`, `DB_PASSWORD` | **XAMPP default:** `root` and an empty password. **Standalone MySQL:** your own user and password |
| `DB_NAME` | `paytrack` |
| `JWT_SECRET` | 32+ random characters. Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CORS_ORIGIN` | `http://localhost:5173` (leave as is for local use) |

### 2. Create the database and tables

Make sure MySQL is running, then in `backend`:

```bash
npm run db:init
```

This creates the `paytrack` database and every table, plus four starter departments and the default payroll settings.

*Alternative (phpMyAdmin):* open http://localhost/phpmyadmin, create a database named `paytrack`, open its **Import** tab, choose `backend/schema.sql`, and click **Go**.

*Dedicated database user (recommended outside your own computer):*

```sql
CREATE DATABASE paytrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'paytrack'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON paytrack.* TO 'paytrack'@'localhost';
```

then load the tables with `mysql -u paytrack -p paytrack < schema.sql` (instead of `npm run db:init`) and put that user and password in `.env`.

### 3. Create your administrator account

There are **no default or demo accounts**. Create the first admin:

```bash
npm run create-admin -- --email you@yourcompany.com --name "Your Name"
```

A temporary password is printed **once**. Copy it. To choose the password yourself, add `--password "your-password"` (8+ characters).

### 4. Start the backend

```bash
npm run dev
```

Leave this terminal open. You should see `PayTrack API listening on http://localhost:4000`.

### 5. Start the frontend

Open a **second** terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open **http://localhost:5173**, select **Sign in**, and use your admin email and the temporary password. You will be asked to choose a new password.

### Next time

Start MySQL (XAMPP), then run `npm run dev` in `backend` and in `frontend`, each in its own terminal.

## Signing in and accounts

- **Admin access:** only the `create-admin` command creates administrators. Run it again with `--reset` to set a new password for an existing admin:
  `npm run create-admin -- --email you@yourcompany.com --reset`
- **Employee accounts are created by the admin.** Go to **Employees → Add employee**. PayTrack saves the employee and creates their login (the email you enter is the username) with a one-time temporary password, which you give to the employee.
- At first sign-in the employee **must choose a new password**. They then see only their own profile, attendance, leave and payslips.
- **Reset password** (admin) issues a new temporary password. **Deactivate** blocks sign-in immediately.
- There is no public sign-up page. Anyone without an account created by an admin cannot sign in.
- Passwords are stored only as bcrypt hashes, so nobody can read them back, which is why the temporary password is shown only once.

## Using the system

**Admin:** Dashboard, Employees, Departments, Attendance (record check-in/out per day), Leave management (approve/reject), Payroll (choose a month, then *Run payroll*), Payslips, Reports (with CSV download).

**Employee:** Dashboard, My profile (and change password), My attendance, Leave (apply and view balances), My payslips.

Typical monthly flow: record attendance → **Payroll → Run payroll** for the month → employees are notified and can open their payslips (use **Download as PDF** in the payslip window and choose *Save as PDF* in the print dialog).

The toggle in the top bar switches **Light mode / Dark mode**.

## Payroll rules

Stored in the `settings` table: `epf_rate` (default 0.08), `ot_multiplier` (1.5) and `ot_divisor` (200, so the hourly rate = basic ÷ 200). Overtime is the time worked beyond 8 hours per day.

- Gross = Basic + Allowances + Overtime
- Net = Gross − Deductions (EPF + other deductions)

These are **sample values**. Check the current Sri Lankan EPF, ETF and APIT rules before using it for real payroll.

## Troubleshooting

| Message | Fix |
|---|---|
| "Cannot reach the PayTrack server" | The backend is not running or crashed. Check the backend terminal and restart it. |
| `JWT_SECRET is missing or too short` | Fill `JWT_SECRET` in `backend/.env` and run the command from the `backend` folder. |
| `Access denied for user` | `DB_USER` / `DB_PASSWORD` in `.env` don't match your database. |
| `ECONNREFUSED` / can't connect to database | MySQL isn't running (start it in XAMPP) or `DB_PORT` is wrong. |
| `Unknown database 'paytrack'` | Run `npm run db:init` (or create it in phpMyAdmin and import `schema.sql`). |
| "Too many sign-in attempts" | After 10 failed attempts the address is blocked for 15 minutes. Wait, then try again. |
| Forgot the admin password | `npm run create-admin -- --email you@yourcompany.com --reset` |

## Production

```bash
cd frontend && npm run build          # creates frontend/dist
cd ../backend && NODE_ENV=production npm start
```

The backend serves `frontend/dist` itself, so one process serves the site and the API. Put it behind HTTPS (a reverse proxy), use a dedicated database user with a strong password, keep `.env` private, set `TRUST_PROXY=1` when behind one proxy (so sign-in rate limiting sees real IP addresses), and set `CORS_ORIGIN` / `VITE_API_URL` only if the frontend is hosted on a different address.

## Project layout

```
backend/
  schema.sql            database tables
  scripts/init-db.js    creates the database and tables
  scripts/create-admin.js
  src/server.js         Express app
  src/routes/auth.js    sign-in, change password
  src/routes/hr.js      employees, attendance, leave, payroll, notifications
  src/payroll.js        payroll calculation
frontend/
  src/pages/            screens (Home, Login, Dashboard, Employees, ...)
  src/api.js            calls to the backend
```

## API (all under `/api`, JWT bearer token)

`POST /auth/login` · `GET /auth/me` · `POST /auth/change-password` · `GET /bootstrap` · `POST /departments` · `DELETE /departments/:id` · `POST /employees` · `PUT /employees/:id` · `POST /employees/:id/toggle` · `POST /employees/:id/reset-password` · `PUT /attendance` · `POST /leaves` · `PUT /leaves/:id` · `POST /payroll/run` · `POST /notifications/read`
