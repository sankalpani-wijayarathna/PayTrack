-- PayTrack schema (MySQL 8+ / MariaDB 10.5+). Run via `npm run db:init`, or:
--   CREATE DATABASE paytrack CHARACTER SET utf8mb4;  then  mysql paytrack < schema.sql

CREATE TABLE IF NOT EXISTS users (
  user_id              INT AUTO_INCREMENT PRIMARY KEY,
  email                VARCHAR(190) NOT NULL UNIQUE,
  full_name            VARCHAR(120) NOT NULL,
  password_hash        VARCHAR(100) NOT NULL,           -- bcrypt, never plain text
  role                 ENUM('admin','employee') NOT NULL,
  must_change_password TINYINT(1) NOT NULL DEFAULT 1,   -- 1 = temporary password, change at next sign-in
  is_active            TINYINT(1) NOT NULL DEFAULT 1,   -- 0 = cannot sign in
  created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS departments (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS employees (
  employee_id   VARCHAR(12) PRIMARY KEY,                -- EMP001, EMP002, ...
  user_id       INT NOT NULL UNIQUE,                    -- every employee has exactly one login account
  department_id INT NOT NULL,
  phone         VARCHAR(30) NULL,
  position      VARCHAR(100) NULL,
  joining_date  DATE NOT NULL,
  basic_salary  DECIMAL(12,2) NOT NULL DEFAULT 0,
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_emp_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_emp_dept FOREIGN KEY (department_id) REFERENCES departments(department_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id   VARCHAR(12) NOT NULL,
  work_date     DATE NOT NULL,
  check_in      TIME NULL,
  check_out     TIME NULL,
  status        ENUM('Present','Late','Absent') NOT NULL DEFAULT 'Present',
  UNIQUE KEY uq_att (employee_id, work_date),
  CONSTRAINT fk_att_emp FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leave_requests (
  leave_id    INT AUTO_INCREMENT PRIMARY KEY,
  employee_id VARCHAR(12) NOT NULL,
  leave_type  ENUM('Annual','Casual','Medical') NOT NULL,
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  reason      VARCHAR(500) NOT NULL,
  status      ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  decided_by  INT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_leave_emp (employee_id),
  CONSTRAINT fk_leave_emp FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE,
  CONSTRAINT fk_leave_by  FOREIGN KEY (decided_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS allowances (
  allowance_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id  VARCHAR(12) NOT NULL,
  name         VARCHAR(60) NOT NULL,                    -- 'Transport', 'Other'
  amount       DECIMAL(12,2) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_allow (employee_id, name),
  CONSTRAINT fk_allow_emp FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS deductions (
  deduction_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id  VARCHAR(12) NOT NULL,
  name         VARCHAR(60) NOT NULL,                    -- 'Other' (EPF is calculated from settings)
  amount       DECIMAL(12,2) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_ded (employee_id, name),
  CONSTRAINT fk_ded_emp FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payroll (
  payroll_id       INT AUTO_INCREMENT PRIMARY KEY,
  employee_id      VARCHAR(12) NOT NULL,
  period           CHAR(7) NOT NULL,                    -- 'YYYY-MM'
  basic            DECIMAL(12,2) NOT NULL,
  transport        DECIMAL(12,2) NOT NULL,
  other_allowance  DECIMAL(12,2) NOT NULL,
  ot_hours         DECIMAL(6,1)  NOT NULL DEFAULT 0,
  overtime         DECIMAL(12,2) NOT NULL,
  gross            DECIMAL(12,2) NOT NULL,
  epf              DECIMAL(12,2) NOT NULL,
  other_deduction  DECIMAL(12,2) NOT NULL,
  total_deductions DECIMAL(12,2) NOT NULL,
  net              DECIMAL(12,2) NOT NULL,
  generated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payroll (employee_id, period),
  CONSTRAINT fk_pay_emp FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  recipient       VARCHAR(12) NOT NULL,                 -- 'admin' or an employee_id
  text            VARCHAR(300) NOT NULL,
  is_read         TINYINT(1) NOT NULL DEFAULT 0,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_note_rcpt (recipient, is_read)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS settings (
  name  VARCHAR(40) PRIMARY KEY,
  value DECIMAL(10,4) NOT NULL
) ENGINE=InnoDB;

-- Payroll rules (sample values: check statutory EPF/ETF/APIT rules before real use)
INSERT IGNORE INTO settings (name, value) VALUES ('epf_rate', 0.08), ('ot_multiplier', 1.5), ('ot_divisor', 200);
-- Starter departments (rename or delete in the app)
INSERT IGNORE INTO departments (name) VALUES ('Human Resources'), ('Finance'), ('Engineering'), ('Operations');
