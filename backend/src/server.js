import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pool } from './db.js';
import authRoutes from './routes/auth.js';
import hrRoutes from './routes/hr.js';

const app = express();
app.set('trust proxy', process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : false);
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (req, res) => { await pool.query('SELECT 1'); res.json({ ok: true }); });
app.use('/api/auth', authRoutes);
app.use('/api', hrRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found.' }));

// Optional: serve the built frontend (frontend/dist) from the same server
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html'))); }

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.status) return res.status(err.status).json({ message: err.message, code: err.code });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid request body.' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'That value already exists (for example, an email that is already in use).' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`PayTrack API listening on http://localhost:${port}`));
