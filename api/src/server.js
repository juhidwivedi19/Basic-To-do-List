import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const pool = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : null;
app.use(cors());
app.use(express.json());
app.get('/api/tasks', async (_req, res) => {
  if (!pool) return res.status(503).json({ error: 'DATABASE_URL is not configured' });
  try {
    const { rows } = await pool.query('SELECT id, title, completed, created_at FROM tasks ORDER BY created_at DESC, id DESC');
    res.json(rows);
  } catch { res.status(500).json({ error: 'Could not load tasks' }); }
});
app.post('/api/tasks', async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'DATABASE_URL is not configured' });
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (title.length < 1 || title.length > 200) return res.status(400).json({ error: 'Task must be 1–200 characters' });
  try {
    const { rows } = await pool.query('INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, completed, created_at', [title]);
    res.status(201).json(rows[0]);
  } catch { res.status(500).json({ error: 'Could not save task' }); }
});
app.get('/api/health', async (_req, res) => {
  if (!pool) return res.status(503).json({ status: 'unavailable', database: 'DATABASE_URL is not configured' });
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ status: 'unavailable', database: 'disconnected' }); }
});
app.listen(port, () => console.log(`Daymark API listening on ${port}`));
