# Daymark

A small responsive web foundation and API backed by PostgreSQL.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer

## Setup

1. Install dependencies: `npm install`
2. Create a local environment file: `Copy-Item .env.example .env` (PowerShell) or `cp .env.example .env` (macOS/Linux).
3. Set `DATABASE_URL` in `.env` to your PostgreSQL connection string. The example is for a local database named `daymark`.
4. Create that database if needed, then apply the schema: `npm run db:migrate`.
5. Start the app and API: `npm run dev`.

Vite serves the responsive web app at `http://localhost:5173`; the API listens at `http://localhost:3001`. Check `GET /api/health` to confirm API and database connectivity. `PORT` can override the API port. `.env` is ignored by git; do not commit credentials.

The initial migration creates `tasks` and a trigger that refreshes `updated_at` whenever the title or completion state changes. CRUD routes are intentionally outside this foundation issue.
