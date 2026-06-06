-- myPal initial schema migration
-- Run: pnpm --filter @mypal/db db:push  (uses drizzle-kit push for development)
-- Or:  pnpm --filter @mypal/db db:migrate (applies this file via drizzle-kit migrate)

CREATE TYPE "task_status" AS ENUM ('todo', 'in_progress', 'done');
CREATE TYPE "task_priority" AS ENUM ('low', 'medium', 'high');
CREATE TYPE "time_log_type" AS ENUM ('pomodoro', 'manual');
CREATE TYPE "goal_status" AS ENUM ('active', 'completed', 'archived');

CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" varchar(255) NOT NULL UNIQUE,
  "name" varchar(255),
  "password_hash" varchar(255) NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "goals" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" varchar(200) NOT NULL,
  "description" text,
  "target_date" date,
  "status" "goal_status" NOT NULL DEFAULT 'active',
  "color" varchar(20),
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "tasks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "goal_id" uuid REFERENCES "goals"("id") ON DELETE SET NULL,
  "title" varchar(255) NOT NULL,
  "description" text,
  "status" "task_status" NOT NULL DEFAULT 'todo',
  "priority" "task_priority",
  "deadline" timestamptz,
  "checklist" jsonb NOT NULL DEFAULT '[]',
  "notes" text,
  "urgent" boolean NOT NULL DEFAULT false,
  "important" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "time_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "task_id" uuid NOT NULL REFERENCES "tasks"("id") ON DELETE CASCADE,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "started_at" timestamptz NOT NULL,
  "ended_at" timestamptz NOT NULL,
  "duration_minutes" integer NOT NULL,
  "type" "time_log_type" NOT NULL DEFAULT 'pomodoro',
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "habits" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" varchar(100) NOT NULL,
  "description" text,
  "color" varchar(20),
  "icon" varchar(50),
  "order" integer NOT NULL DEFAULT 0,
  "archived" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "habit_checkins" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "habit_id" uuid NOT NULL REFERENCES "habits"("id") ON DELETE CASCADE,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "date" date NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "milestones" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "goal_id" uuid NOT NULL REFERENCES "goals"("id") ON DELETE CASCADE,
  "title" varchar(200) NOT NULL,
  "completed" boolean NOT NULL DEFAULT false,
  "completed_at" timestamptz,
  "order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp NOT NULL DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS "idx_tasks_user_id" ON "tasks"("user_id");
CREATE INDEX IF NOT EXISTS "idx_tasks_deadline" ON "tasks"("deadline");
CREATE INDEX IF NOT EXISTS "idx_tasks_status" ON "tasks"("status");
CREATE INDEX IF NOT EXISTS "idx_time_logs_user_id" ON "time_logs"("user_id");
CREATE INDEX IF NOT EXISTS "idx_time_logs_task_id" ON "time_logs"("task_id");
CREATE INDEX IF NOT EXISTS "idx_time_logs_started_at" ON "time_logs"("started_at");
CREATE INDEX IF NOT EXISTS "idx_habits_user_id" ON "habits"("user_id");
CREATE INDEX IF NOT EXISTS "idx_habit_checkins_habit_id" ON "habit_checkins"("habit_id");
CREATE INDEX IF NOT EXISTS "idx_habit_checkins_date" ON "habit_checkins"("date");
CREATE INDEX IF NOT EXISTS "idx_goals_user_id" ON "goals"("user_id");
CREATE INDEX IF NOT EXISTS "idx_milestones_goal_id" ON "milestones"("goal_id");
