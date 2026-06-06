import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, habitCheckins, habits } from '@mypal/db';
import { eq, and, gte, lte } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth';

const habitCheckinsRouter = new Hono();
habitCheckinsRouter.use('*', authMiddleware);

habitCheckinsRouter.get('/:habitId/checkins', async (c) => {
  const userId = c.get('userId');
  const { habitId } = c.req.param();
  const { from, to } = c.req.query();

  // Verify habit ownership
  const [habit] = await db
    .select({ id: habits.id })
    .from(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .limit(1);

  if (!habit) return c.json({ error: 'Habit not found' }, 404);

  const conditions = [
    eq(habitCheckins.habitId, habitId),
    eq(habitCheckins.userId, userId),
  ];
  if (from) conditions.push(gte(habitCheckins.date, from));
  if (to) conditions.push(lte(habitCheckins.date, to));

  const checkins = await db
    .select()
    .from(habitCheckins)
    .where(and(...conditions));

  return c.json({ data: checkins });
});

const checkinSchema = z.object({
  date: z.string().optional(), // ISO date, defaults to today
});

habitCheckinsRouter.post('/:habitId/checkins', zValidator('json', checkinSchema), async (c) => {
  const userId = c.get('userId');
  const { habitId } = c.req.param();
  const { date } = c.req.valid('json');

  const checkinDate = date ?? new Date().toISOString().split('T')[0];

  // Verify habit ownership
  const [habit] = await db
    .select({ id: habits.id })
    .from(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .limit(1);

  if (!habit) return c.json({ error: 'Habit not found' }, 404);

  // Check for existing check-in on this date
  const [existing] = await db
    .select()
    .from(habitCheckins)
    .where(
      and(
        eq(habitCheckins.habitId, habitId),
        eq(habitCheckins.userId, userId),
        eq(habitCheckins.date, checkinDate)
      )
    )
    .limit(1);

  if (existing) {
    return c.json({ data: existing }); // Idempotent
  }

  const [checkin] = await db
    .insert(habitCheckins)
    .values({ habitId, userId, date: checkinDate })
    .returning();

  return c.json({ data: checkin }, 201);
});

habitCheckinsRouter.delete('/:habitId/checkins/:date', async (c) => {
  const userId = c.get('userId');
  const { habitId, date } = c.req.param();

  const [deleted] = await db
    .delete(habitCheckins)
    .where(
      and(
        eq(habitCheckins.habitId, habitId),
        eq(habitCheckins.userId, userId),
        eq(habitCheckins.date, date)
      )
    )
    .returning({ id: habitCheckins.id });

  if (!deleted) return c.json({ error: 'Check-in not found' }, 404);
  return c.json({ data: { id: deleted.id } });
});

export { habitCheckinsRouter };
