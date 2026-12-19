import 'dotenv/config';
import fs from 'node:fs';
import mysql from 'mysql2/promise';

const name = process.env.DB_NAME || 'paytrack';
if (!/^[A-Za-z0-9_]+$/.test(name)) { console.error('DB_NAME may only contain letters, numbers and underscores.'); process.exit(1); }
const c = await mysql.createConnection({
  host: process.env.DB_HOST || 'localhost', port: +(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', multipleStatements: true,
});
await c.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
await c.changeUser({ database: name });
await c.query(fs.readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
console.log(`Database "${name}" is ready.`);
await c.end();
