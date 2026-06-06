import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, timeLogs, tasks } from '@mypal/db';
import { eq, and, gte, lte, sql, desc } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth';

const timeLogsRouter = new Hono();
timeLogsRouter.use('*', authMiddleware);

const createTimeLogSchema = z.object({
  taskId: z.string().uuid(),
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime(),
  durationMinutes: z.number().int().min(1),
  type: z.enum(['pomodoro', 'manual']).default('pomodoro'),
});

const updateTimeLogSchema = z.object({
  startedAt: z.string().datetime().optional(),
  endedAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(1).optional(),
});

timeLogsRouter.get('/', async (c) => {
  const userId = c.get('userId');
  const { taskId, from, to } = c.req.query();

  const conditions = [eq(timeLogs.userId, userId)];
  if (taskId) conditions.push(eq(timeLogs.taskId, taskId));
  if (from) conditions.push(gte(timeLogs.startedAt, new Date(from)));
  if (to) conditions.push(lte(timeLogs.startedAt, new Date(to)));

  const result = await db
    .select()
    .from(timeLogs)
    .where(and(...conditions))
    .orderBy(desc(timeLogs.startedAt));

  return c.json({ data: result });
});

timeLogsRouter.post('/', zValidator('json', createTimeLogSchema), async (c) => {
  const userId = c.get('userId');
  const body = c.req.valid('json');

  // Verify task belongs to user
  const [task] = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, body.taskId), eq(tasks.userId, userId)))
    .limit(1);

  if (!task) return c.json({ error: 'Task not found' }, 404);

  const [log] = await db
    .insert(timeLogs)
    .values({
      ...body,
      userId,
      startedAt: new Date(body.startedAt),
      endedAt: new Date(body.endedAt),
    })
    .returning();

  return c.json({ data: log }, 201);
});

timeLogsRouter.patch('/:id', zValidator('json', updateTimeLogSchema), async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();
  const body = c.req.valid('json');

  const updateData: Record<string, unknown> = {};
  if (body.startedAt) updateData.startedAt = new Date(body.startedAt);
  if (body.endedAt) updateData.endedAt = new Date(body.endedAt);
  if (body.durationMinutes) updateData.durationMinutes = body.durationMinutes;

  const [log] = await db
    .update(timeLogs)
    .set(updateData)
    .where(and(eq(timeLogs.id, id), eq(timeLogs.userId, userId)))
    .returning();

  if (!log) return c.json({ error: 'Time log not found' }, 404);
  return c.json({ data: log });
});

timeLogsRouter.delete('/:id', async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();

  const [deleted] = await db
    .delete(timeLogs)
    .where(and(eq(timeLogs.id, id), eq(timeLogs.userId, userId)))
    .returning({ id: timeLogs.id });

  if (!deleted) return c.json({ error: 'Time log not found' }, 404);
  return c.json({ data: { id: deleted.id } });
});

// GET /api/analytics/productivity
timeLogsRouter.get('/analytics/productivity', async (c) => {
  const userId = c.get('userId');
  const { period = 'week' } = c.req.query();

  const days = period === 'week' ? 7 : 30;
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  fromDate.setHours(0, 0, 0, 0);

  const logs = await db
    .select()
    .from(timeLogs)
    .where(and(eq(timeLogs.userId, userId), gte(timeLogs.startedAt, fromDate)))
    .orderBy(timeLogs.startedAt);

  // Calculate daily breakdown
  const dailyMap = new Map<string, { pomodoros: number; minutes: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(fromDate);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().split('T')[0];
    dailyMap.set(key, { pomodoros: 0, minutes: 0 });
  }

  let totalPomodoros = 0;
  let totalMinutes = 0;
  const taskMinutes = new Map<string, number>();

  for (const log of logs) {
    const key = new Date(log.startedAt).toISOString().split('T')[0];
    const day = dailyMap.get(key);
    if (day) {
      if (log.type === 'pomodoro') {
        day.pomodoros++;
        totalPomodoros++;
      }
      day.minutes += log.durationMinutes;
      totalMinutes += log.durationMinutes;
    }
    taskMinutes.set(log.taskId, (taskMinutes.get(log.taskId) ?? 0) + log.durationMinutes);
  }

  // Compute streak
  let pomodoroStreak = 0;
  const today = new Date().toISOString().split('T')[0];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(fromDate);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().split('T')[0];
    const day = dailyMap.get(key);
    if (day && day.pomodoros > 0) {
      if (key === today || pomodoroStreak > 0) pomodoroStreak++;
    } else if (pomodoroStreak > 0) {
      break;
    }
  }

  // Top tasks
  const topTaskIds = [...taskMinutes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id]) => id);

  const topTaskDetails = topTaskIds.length > 0
    ? await db
        .select({ id: tasks.id, title: tasks.title })
        .from(tasks)
        .where(eq(tasks.userId, userId))
    : [];

  const topTasks = topTaskIds.map((id) => {
    const t = topTaskDetails.find((td) => td.id === id);
    return { taskId: id, title: t?.title ?? 'Unknown', minutes: taskMinutes.get(id) ?? 0 };
  });

  return c.json({
    data: {
      totalPomodoros,
      totalMinutes,
      pomodoroStreak,
      dailyBreakdown: [...dailyMap.entries()].map(([date, v]) => ({ date, ...v })),
      topTasks,
    },
  });
});

export { timeLogsRouter };
