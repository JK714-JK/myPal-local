import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, goals, milestones, tasks } from '@mypal/db';
import { eq, and, asc } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth';

const goalsRouter = new Hono();
goalsRouter.use('*', authMiddleware);

const createGoalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  targetDate: z.string().optional(),
  color: z.string().optional(),
});

const updateGoalSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional().nullable(),
  targetDate: z.string().optional().nullable(),
  status: z.enum(['active', 'completed', 'archived']).optional(),
  color: z.string().optional().nullable(),
});

const createMilestoneSchema = z.object({
  title: z.string().min(1).max(200),
  order: z.number().int().optional(),
});

const updateMilestoneSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  completed: z.boolean().optional(),
  order: z.number().int().optional(),
});

function computeProgress(
  milestonesData: { completed: boolean }[],
  linkedTasksData: { status: string }[]
): number {
  if (milestonesData.length > 0) {
    const completed = milestonesData.filter((m) => m.completed).length;
    return Math.round((completed / milestonesData.length) * 100);
  }
  if (linkedTasksData.length > 0) {
    const completed = linkedTasksData.filter((t) => t.status === 'done').length;
    return Math.round((completed / linkedTasksData.length) * 100);
  }
  return 0;
}

goalsRouter.get('/', async (c) => {
  const userId = c.get('userId');
  const { status } = c.req.query();

  const conditions = [eq(goals.userId, userId)];
  if (status) {
    conditions.push(eq(goals.status, status as 'active' | 'completed' | 'archived'));
  } else {
    conditions.push(eq(goals.status, 'active'));
  }

  const goalsData = await db
    .select()
    .from(goals)
    .where(and(...conditions))
    .orderBy(asc(goals.createdAt));

  const result = await Promise.all(
    goalsData.map(async (goal) => {
      const milestonesData = await db
        .select({ completed: milestones.completed })
        .from(milestones)
        .where(eq(milestones.goalId, goal.id));

      const linkedTasksData = await db
        .select({ status: tasks.status })
        .from(tasks)
        .where(and(eq(tasks.goalId, goal.id), eq(tasks.userId, userId)));

      const progress = computeProgress(milestonesData, linkedTasksData);
      return { ...goal, progress };
    })
  );

  return c.json({ data: result });
});

goalsRouter.post('/', zValidator('json', createGoalSchema), async (c) => {
  const userId = c.get('userId');
  const body = c.req.valid('json');

  const [goal] = await db
    .insert(goals)
    .values({ ...body, userId, status: 'active' })
    .returning();

  return c.json({ data: { ...goal, progress: 0 } }, 201);
});

goalsRouter.get('/:id', async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();

  const [goal] = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) return c.json({ error: 'Goal not found' }, 404);

  const milestonesData = await db
    .select()
    .from(milestones)
    .where(eq(milestones.goalId, id))
    .orderBy(asc(milestones.order));

  const linkedTasks = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.goalId, id), eq(tasks.userId, userId)));

  const progress = computeProgress(
    milestonesData.map((m) => ({ completed: m.completed })),
    linkedTasks.map((t) => ({ status: t.status }))
  );

  return c.json({ data: { ...goal, milestones: milestonesData, linkedTasks, progress } });
});

goalsRouter.patch('/:id', zValidator('json', updateGoalSchema), async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();
  const body = c.req.valid('json');

  const updateData: Record<string, unknown> = { ...body, updatedAt: new Date() };

  const [goal] = await db
    .update(goals)
    .set(updateData)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .returning();

  if (!goal) return c.json({ error: 'Goal not found' }, 404);
  return c.json({ data: goal });
});

goalsRouter.delete('/:id', async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();

  // Unlink tasks from this goal
  await db
    .update(tasks)
    .set({ goalId: null })
    .where(and(eq(tasks.goalId, id), eq(tasks.userId, userId)));

  const [deleted] = await db
    .delete(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .returning({ id: goals.id });

  if (!deleted) return c.json({ error: 'Goal not found' }, 404);
  return c.json({ data: { id: deleted.id } });
});

// Milestone routes
goalsRouter.post('/:id/milestones', zValidator('json', createMilestoneSchema), async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();
  const body = c.req.valid('json');

  const [goal] = await db
    .select({ id: goals.id })
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) return c.json({ error: 'Goal not found' }, 404);

  const existing = await db
    .select({ order: milestones.order })
    .from(milestones)
    .where(eq(milestones.goalId, id))
    .orderBy(asc(milestones.order));

  const maxOrder = existing.length > 0 ? existing[existing.length - 1].order + 1 : 0;

  const [milestone] = await db
    .insert(milestones)
    .values({ goalId: id, title: body.title, order: body.order ?? maxOrder })
    .returning();

  return c.json({ data: milestone }, 201);
});

goalsRouter.patch('/:id/milestones/:milestoneId', zValidator('json', updateMilestoneSchema), async (c) => {
  const userId = c.get('userId');
  const { id, milestoneId } = c.req.param();
  const body = c.req.valid('json');

  // Verify goal ownership
  const [goal] = await db
    .select({ id: goals.id })
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) return c.json({ error: 'Goal not found' }, 404);

  const updateData: Record<string, unknown> = { ...body };
  if (body.completed === true) {
    updateData.completedAt = new Date();
  } else if (body.completed === false) {
    updateData.completedAt = null;
  }

  const [milestone] = await db
    .update(milestones)
    .set(updateData)
    .where(and(eq(milestones.id, milestoneId), eq(milestones.goalId, id)))
    .returning();

  if (!milestone) return c.json({ error: 'Milestone not found' }, 404);
  return c.json({ data: milestone });
});

goalsRouter.delete('/:id/milestones/:milestoneId', async (c) => {
  const userId = c.get('userId');
  const { id, milestoneId } = c.req.param();

  const [goal] = await db
    .select({ id: goals.id })
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) return c.json({ error: 'Goal not found' }, 404);

  const [deleted] = await db
    .delete(milestones)
    .where(and(eq(milestones.id, milestoneId), eq(milestones.goalId, id)))
    .returning({ id: milestones.id });

  if (!deleted) return c.json({ error: 'Milestone not found' }, 404);
  return c.json({ data: { id: deleted.id } });
});

export { goalsRouter };
