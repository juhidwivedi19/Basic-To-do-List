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
  if (!pool) return res.status(503).json({ error: 'Service unavailable' });
  try {
    await pool.query('SELECT 1');
    return res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({ error: 'Service unavailable' });
  }
});
app.get('/api/tasks', async (req, res) => {
  const filter = req.query.filter ?? 'all';
  if (typeof filter !== 'string' || !['all', 'active', 'completed'].includes(filter)) {
    return res.status(400).json({ error: 'Invalid filter. Use all, active, or completed.' });
  }
  if (!pool) return res.status(503).json({ error: 'Service unavailable' });
  try {
    const conditions = { all: '', active: ' WHERE completed = $1', completed: ' WHERE completed = $1' };
    const values = filter === 'all' ? [] : [filter === 'completed'];
    const { rows } = await pool.query(`SELECT id, title, completed, created_at, updated_at FROM tasks${conditions[filter]} ORDER BY created_at DESC, id DESC`, values);
    return res.json(rows);
  } catch (error) {
    console.error('Task listing failed:', error);
    return res.status(500).json({ error: 'Unable to retrieve tasks' });
  }
});
app.use((error, _req, res, _next) => {
  console.error('API request failed:', error);
  res.status(500).json({ error: 'Internal server error' });
});
app.listen(port, () => console.log(`Daymark API listening on ${port}`));
