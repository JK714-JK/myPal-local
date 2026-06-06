import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, tasks } from '@mypal/db';
import { eq, and, gte, lte, asc, desc } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth';

const tasksRouter = new Hono();
tasksRouter.use('*', authMiddleware);

const checklistItemSchema = z.object({
  text: z.string(),
  completed: z.boolean(),
});

const createTaskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  deadline: z.string().optional(),
  checklist: z.array(checklistItemSchema).optional().default([]),
  notes: z.string().optional(),
  urgent: z.boolean().optional().default(false),
  important: z.boolean().optional().default(false),
  goalId: z.string().uuid().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional().nullable(),
  deadline: z.string().optional().nullable(),
  checklist: z.array(checklistItemSchema).optional(),
  notes: z.string().optional().nullable(),
  urgent: z.boolean().optional(),
  important: z.boolean().optional(),
  goalId: z.string().uuid().optional().nullable(),
});

tasksRouter.get('/', async (c) => {
  const userId = c.get('userId');
  const { status, priority, upcoming, from, to, goalId } = c.req.query();

  const conditions = [eq(tasks.userId, userId)];

  if (status) {
    conditions.push(eq(tasks.status, status as 'todo' | 'in_progress' | 'done'));
  }
  if (priority) {
    conditions.push(eq(tasks.priority, priority as 'low' | 'medium' | 'high'));
  }
  if (upcoming === '7d') {
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    conditions.push(gte(tasks.deadline, now));
    conditions.push(lte(tasks.deadline, sevenDaysLater));
  }
  if (from) {
    conditions.push(gte(tasks.deadline, new Date(from)));
  }
  if (to) {
    conditions.push(lte(tasks.deadline, new Date(to)));
  }
  if (goalId) {
    conditions.push(eq(tasks.goalId, goalId));
  }

  const result = await db
    .select()
    .from(tasks)
    .where(and(...conditions))
    .orderBy(asc(tasks.deadline), desc(tasks.priority));

  return c.json({ data: result });
});

tasksRouter.post('/', zValidator('json', createTaskSchema), async (c) => {
  const userId = c.get('userId');
  const body = c.req.valid('json');

  const [task] = await db
    .insert(tasks)
    .values({
      ...body,
      userId,
      deadline: body.deadline ? new Date(body.deadline) : undefined,
      checklist: body.checklist ?? [],
    })
    .returning();

  return c.json({ data: task }, 201);
});

tasksRouter.get('/:id', async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();

  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .limit(1);

  if (!task) return c.json({ error: 'Task not found' }, 404);
  return c.json({ data: task });
});

tasksRouter.patch('/:id', zValidator('json', updateTaskSchema), async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();
  const body = c.req.valid('json');

  const updateData: Record<string, unknown> = { ...body, updatedAt: new Date() };
  if (body.deadline !== undefined) {
    updateData.deadline = body.deadline ? new Date(body.deadline) : null;
  }

  const [task] = await db
    .update(tasks)
    .set(updateData)
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .returning();

  if (!task) return c.json({ error: 'Task not found' }, 404);
  return c.json({ data: task });
});

tasksRouter.delete('/:id', async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();

  const [deleted] = await db
    .delete(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .returning({ id: tasks.id });

  if (!deleted) return c.json({ error: 'Task not found' }, 404);
  return c.json({ data: { id: deleted.id } });
});

const checklistUpdateSchema = z.object({
  checklist: z.array(checklistItemSchema),
});

tasksRouter.patch('/:id/checklist', zValidator('json', checklistUpdateSchema), async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();
  const { checklist } = c.req.valid('json');

  const [task] = await db
    .update(tasks)
    .set({ checklist, updatedAt: new Date() })
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .returning();

  if (!task) return c.json({ error: 'Task not found' }, 404);
  return c.json({ data: task });
});

export { tasksRouter };
