# myPal (local) — Quickstart for macOS

This is a self-contained clone of myPal set up to run with **one command** using Docker. No need to install Node, pnpm, or Postgres.

## 1. One-time setup

Install Docker Desktop if you don't already have it:

```bash
brew install --cask docker
open -a Docker
```

Wait until Docker Desktop's status bar says **"Engine running"**.

## 2. Add your OpenAI key (optional but recommended)

Open `.env` and replace the placeholder:

```
OPENAI_API_KEY=sk-REPLACE_ME
```

Get a key at <https://platform.openai.com/api-keys>. The app boots fine without it — only the AI assistant route will fail.

## 3. Run it

```bash
./run.sh
```

That's it. First run takes a few minutes (downloads Postgres, builds two Node images). Subsequent runs are seconds.

When the logs settle, open:

- **Web app:** <http://localhost:3000>
- **API health:** <http://localhost:3001/health>
- **Postgres:** `postgresql://postgres:password@localhost:5433/mypal` (note port **5433** to avoid clashing with native Postgres)

## 4. Common operations

| Task | Command |
| --- | --- |
| Stop everything | `Ctrl+C` in the run.sh window, or `docker compose down` |
| Stop **and wipe the database** | `docker compose down -v` |
| Restart cleanly | `docker compose down && ./run.sh` |
| See logs of one service | `docker compose logs -f api` (or `web`, `db`) |
| Rebuild after code changes | `./run.sh` (the `--build` flag is on by default) |
| Connect to Postgres | `psql postgresql://postgres:password@localhost:5433/mypal` |

## 5. What's pre-configured

The clone ships with a working `.env` containing:

- A randomly generated `JWT_SECRET` and `NEXTAUTH_SECRET` (unique to your clone — fine for local use, **regenerate before deploying**).
- Postgres credentials wired to the docker-compose `db` service.
- All URL env vars pointing at `localhost:3000` / `localhost:3001`.

The Postgres `db` container auto-loads `packages/db/migrations/0000_initial.sql` on first boot, so the schema is ready before the API starts.

## 6. Troubleshooting

**"port is already allocated"** — something else is using port 3000, 3001, or 5433. Either stop the other process or edit the `ports:` lines in `docker-compose.yml` to use other host ports.

**API logs say `DATABASE_URL environment variable is not set`** — the `.env` file went missing. Restore it from version control or re-clone.

**Web shows "Failed to fetch"** — usually means the API container is still starting. Wait 30 seconds and refresh; the API runs a healthcheck at `/health` once it's up.

**Want to nuke everything and start over** — `docker compose down -v && docker system prune -f`.

## 7. Where to look in the code

- `apps/web/` — Next.js 14 frontend.
- `apps/api/` — Hono backend.
- `packages/db/` — Drizzle ORM schema + the SQL migration that auto-runs.
- `packages/types/` — types shared between frontend and backend.

When you change source files, just re-run `./run.sh` — Docker's layer cache makes rebuilds fast.
