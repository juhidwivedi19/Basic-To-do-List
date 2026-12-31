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
const taskIdPattern = /^[1-9]\d*$/;
const isValidTitle = (title) => typeof title === 'string' && title.trim().length >= 1 && title.trim().length <= 200;

app.patch('/api/tasks/:id', async (req, res) => {
  if (!taskIdPattern.test(req.params.id)) return res.status(400).json({ error: 'Task ID must be a positive integer.' });
  const fields = Object.keys(req.body ?? {});
  if (fields.length === 0 || fields.some((field) => !['title', 'completed'].includes(field))) {
    return res.status(400).json({ error: 'Provide title and/or completed to update.' });
  }
  if ('title' in req.body && !isValidTitle(req.body.title)) return res.status(400).json({ error: 'Title must be 1–200 characters.' });
  if ('completed' in req.body && typeof req.body.completed !== 'boolean') return res.status(400).json({ error: 'Completed must be a boolean.' });
  if (!pool) return res.status(503).json({ error: 'Task service is unavailable.' });

  const values = [req.params.id];
  const assignments = [];
  if ('title' in req.body) { values.push(req.body.title.trim()); assignments.push(`title = $${values.length}`); }
  if ('completed' in req.body) { values.push(req.body.completed); assignments.push(`completed = $${values.length}`); }
  try {
    const result = await pool.query(`UPDATE tasks SET ${assignments.join(', ')} WHERE id = $1 RETURNING *`, values);
    if (!result.rowCount) return res.status(404).json({ error: 'Task not found.' });
    return res.json(result.rows[0]);
  } catch (error) { console.error('Failed to update task:', error); return res.status(500).json({ error: 'Unable to update task.' }); }
});

app.delete('/api/tasks/:id', async (req, res) => {
  if (!taskIdPattern.test(req.params.id)) return res.status(400).json({ error: 'Task ID must be a positive integer.' });
  if (!pool) return res.status(503).json({ error: 'Task service is unavailable.' });
  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Task not found.' });
    return res.status(204).end();
  } catch (error) { console.error('Failed to delete task:', error); return res.status(500).json({ error: 'Unable to delete task.' }); }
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
