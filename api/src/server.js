import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const pool = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : null;
app.use(cors());
app.use(express.json());
app.get('/api/health', async (_req, res) => {
  if (!pool) return res.status(503).json({ status: 'unavailable', database: 'DATABASE_URL is not configured' });
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ status: 'unavailable', database: 'disconnected' }); }
});
app.post('/api/tasks', async (req, res) => {
  const { title } = req.body ?? {};
  if (typeof title !== 'string') {
    return res.status(400).json({ error: 'Title must be a string.' });
  }
  const normalizedTitle = title.trim();
  if (!normalizedTitle) {
    return res.status(400).json({ error: 'Title cannot be empty.' });
  }
  if (normalizedTitle.length > 200) {
    return res.status(400).json({ error: 'Title must be 200 characters or fewer.' });
  }
  if (!pool) {
    return res.status(503).json({ error: 'Task service is temporarily unavailable.' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO tasks (title, completed) VALUES ($1, FALSE) RETURNING id, title, completed, created_at, updated_at',
      [normalizedTitle],
    );
    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Failed to create task:', error);
    return res.status(500).json({ error: 'Unable to create task right now.' });
  }
});
app.listen(port, () => console.log(`Daymark API listening on ${port}`));
