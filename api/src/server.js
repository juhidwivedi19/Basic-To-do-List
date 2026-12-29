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
app.listen(port, () => console.log(`Daymark API listening on ${port}`));
