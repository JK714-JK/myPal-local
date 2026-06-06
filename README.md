# myPal

A self-hosted personal productivity companion. myPal brings your tasks, goals, habits, focus sessions, and an AI assistant together in one place — and runs entirely on your own machine with a single command.

![Made with TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178c6?logo=typescript&logoColor=white)
![Next.js 14](https://img.shields.io/badge/Next.js-14-000000?logo=next.js&logoColor=white)
![Hono](https://img.shields.io/badge/API-Hono-ff5d01)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169e1?logo=postgresql&logoColor=white)

---

## Features

- **Tasks** — Create, organize, and track tasks with status (`todo` / `in progress` / `done`) and priority levels.
- **Eisenhower Matrix** — Triage tasks by urgency and importance to focus on what matters.
- **Goals & Milestones** — Set long-term goals, break them into milestones, and track progress to completion.
- **Habits** — Build routines with daily check-ins and streak tracking.
- **Pomodoro & Time Logging** — Run focus sessions and log time, both via the Pomodoro timer and manually.
- **Calendar** — See your tasks and schedule on a calendar view.
- **AI Assistant** — Chat with an OpenAI-powered assistant for planning and productivity help.
- **Analytics** — Visualize where your time goes.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | [Next.js 14](https://nextjs.org/) (App Router), React 18, Tailwind CSS, Radix UI, Recharts, Zustand, SWR |
| Backend | [Hono](https://hono.dev/) on Node, JWT auth, [OpenAI](https://platform.openai.com/) |
| Database | PostgreSQL with [Drizzle ORM](https://orm.drizzle.team/) |
| Tooling | pnpm workspaces, [Turborepo](https://turbo.build/), TypeScript, Docker Compose |

## Project Structure

```
.
├── apps/
│   ├── web/        # Next.js 14 frontend (port 3000)
│   └── api/        # Hono backend API (port 3001)
├── packages/
│   ├── db/         # Drizzle ORM schema + SQL migrations
│   └── types/      # Shared TypeScript types (entities, API, assistant)
├── docker-compose.yml
└── run.sh          # One-command launcher
```

## Quick Start (Docker)

The fastest way to run myPal — no need to install Node, pnpm, or Postgres locally.

1. **Install Docker Desktop** (if you don't have it):

   ```bash
   brew install --cask docker
   open -a Docker
   ```

   Wait until Docker Desktop shows **"Engine running"**.

2. **(Optional) Add your OpenAI key** in `.env` to enable the AI assistant:

   ```
   OPENAI_API_KEY=sk-...
   ```

   The app boots fine without it — only the AI assistant route requires it.

3. **Run it:**

   ```bash
   ./run.sh
   ```

   First run takes a few minutes (downloads Postgres, builds the web and API images). Subsequent runs are seconds.

Once the logs settle, open:

- **Web app:** <http://localhost:3000>
- **API health:** <http://localhost:3001/health>
- **Postgres:** `postgresql://postgres:password@localhost:5433/mypal` (port **5433** to avoid clashing with native Postgres)

> See [QUICKSTART.md](./QUICKSTART.md) for troubleshooting and common operations.

## Local Development (without Docker)

Requires Node ≥ 18 and pnpm 9.

```bash
# Install dependencies
pnpm install

# Copy and configure environment variables
cp .env.example .env

# Generate the Drizzle client and run migrations
pnpm db:generate
pnpm db:migrate

# Start all apps in dev mode (Turborepo)
pnpm dev
```

### Useful scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Run web + API in watch mode |
| `pnpm build` | Build all apps and packages |
| `pnpm lint` | Lint the workspace |
| `pnpm type-check` | Type-check the workspace |
| `pnpm db:generate` | Generate Drizzle artifacts |
| `pnpm db:migrate` | Apply database migrations |
| `pnpm db:push` | Push schema to the database |

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing API JWTs |
| `NEXTAUTH_SECRET` | Secret for NextAuth sessions |
| `NEXTAUTH_URL` | Base URL of the web app |
| `OPENAI_API_KEY` | OpenAI key for the AI assistant (optional) |
| `API_URL` / `NEXT_PUBLIC_API_URL` | URL of the backend API |

> **Note:** The bundled `.env` ships with randomly generated secrets for local use. **Regenerate them before deploying anywhere public.**

## API Overview

The Hono backend exposes a JSON API under `/api`:

| Route | Purpose |
| --- | --- |
| `/api/auth` | Register / login (JWT) |
| `/api/tasks` | Task CRUD |
| `/api/goals` | Goals and milestones |
| `/api/habits` | Habits and check-ins |
| `/api/time-logs` | Time logging and analytics |
| `/api/assistant` | AI assistant chat |
| `/health` | Health check |

## License

This project is provided as-is for personal use. Add a license file to clarify terms before distributing.
