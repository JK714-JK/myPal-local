import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';

import { authRouter } from './routes/auth';
import { tasksRouter } from './routes/tasks';
import { timeLogsRouter } from './routes/time-logs';
import { habitsRouter } from './routes/habits';
import { habitCheckinsRouter } from './routes/habit-checkins';
import { goalsRouter } from './routes/goals';
import { assistantRouter } from './routes/assistant';

const app = new Hono();

// Global middleware
app.use('*', logger());
app.use('*', secureHeaders());
app.use(
  '*',
  cors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Health check
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Routes
app.route('/api/auth', authRouter);
app.route('/api/tasks', tasksRouter);
app.route('/api/time-logs', timeLogsRouter);
app.route('/api/habits', habitsRouter);
app.route('/api/habits', habitCheckinsRouter); // Checkin routes nested under habits
app.route('/api/goals', goalsRouter);
app.route('/api/assistant', assistantRouter);

// Analytics (served from time-logs router)
app.route('/api', timeLogsRouter);

// 404 handler
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// Error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error', message: err.message }, 500);
});

const port = parseInt(process.env.PORT ?? '3001', 10);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`myPal API running on http://localhost:${info.port}`);
});

export default app;
