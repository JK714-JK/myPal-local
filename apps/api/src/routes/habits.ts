import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, habits, habitCheckins } from '@mypal/db';
import { eq, and, asc } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth';

const habitsRouter = new Hono();
habitsRouter.use('*', authMiddleware);

const createHabitSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

const updateHabitSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  order: z.number().int().optional(),
  archived: z.boolean().optional(),
});

function computeStreaks(checkinDates: string[]): { current: number; longest: number } {
  if (checkinDates.length === 0) return { current: 0, longest: 0 };

  const sortedDates = [...new Set(checkinDates)].sort();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diffDays = (curr.getTime() - prev.getTime()) / 86400000;
    if (diffDays === 1) {
      tempStreak++;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  // Current streak: ends on today or yesterday
  const lastDate = sortedDates[sortedDates.length - 1];
  if (lastDate === today || lastDate === yesterday) {
    let streak = 1;
    for (let i = sortedDates.length - 2; i >= 0; i--) {
      const curr = new Date(sortedDates[i + 1]);
      const prev = new Date(sortedDates[i]);
      const diffDays = (curr.getTime() - prev.getTime()) / 86400000;
      if (diffDays === 1) {
        streak++;
      } else {
        break;
      }
    }
    currentStreak = streak;
  }

  return { current: currentStreak, longest: longestStreak };
}

habitsRouter.get('/', async (c) => {
  const userId = c.get('userId');

  const allHabits = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, userId), eq(habits.archived, false)))
    .orderBy(asc(habits.order));

  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

  const allCheckins = await db
    .select()
    .from(habitCheckins)
    .where(eq(habitCheckins.userId, userId));

  const result = allHabits.map((habit) => {
    const habitCheckinDates = allCheckins
      .filter((c) => c.habitId === habit.id)
      .map((c) => c.date);

    const checkedToday = habitCheckinDates.includes(today);
    const { current, longest } = computeStreaks(habitCheckinDates);

    const last30 = habitCheckinDates.filter((d) => d >= thirtyDaysAgo && d <= today);
    const daysSinceStart = Math.min(
      30,
      Math.ceil((Date.now() - new Date(habit.createdAt).getTime()) / 86400000) + 1
    );
    const completionRate30d = daysSinceStart > 0 ? (last30.length / daysSinceStart) * 100 : 0;

    return {
      ...habit,
      checkedToday,
      currentStreak: current,
      longestStreak: longest,
      completionRate30d: Math.round(completionRate30d),
    };
  });

  return c.json({ data: result });
});

habitsRouter.post('/', zValidator('json', createHabitSchema), async (c) => {
  const userId = c.get('userId');
  const body = c.req.valid('json');

  // Get max order
  const existing = await db
    .select({ order: habits.order })
    .from(habits)
    .where(eq(habits.userId, userId))
    .orderBy(asc(habits.order));

  const maxOrder = existing.length > 0 ? existing[existing.length - 1].order + 1 : 0;

  const [habit] = await db
    .insert(habits)
    .values({ ...body, userId, order: maxOrder })
    .returning();

  return c.json({ data: habit }, 201);
});

habitsRouter.patch('/:id', zValidator('json', updateHabitSchema), async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();
  const body = c.req.valid('json');

  const [habit] = await db
    .update(habits)
    .set(body)
    .where(and(eq(habits.id, id), eq(habits.userId, userId)))
    .returning();

  if (!habit) return c.json({ error: 'Habit not found' }, 404);
  return c.json({ data: habit });
});

habitsRouter.delete('/:id', async (c) => {
  const userId = c.get('userId');
  const { id } = c.req.param();

  const [deleted] = await db
    .delete(habits)
    .where(and(eq(habits.id, id), eq(habits.userId, userId)))
    .returning({ id: habits.id });

  if (!deleted) return c.json({ error: 'Habit not found' }, 404);
  return c.json({ data: { id: deleted.id } });
});

// Reorder habits
const reorderSchema = z.object({ orderedIds: z.array(z.string().uuid()) });
habitsRouter.post('/reorder', zValidator('json', reorderSchema), async (c) => {
  const userId = c.get('userId');
  const { orderedIds } = c.req.valid('json');

  await Promise.all(
    orderedIds.map((id, index) =>
      db
        .update(habits)
        .set({ order: index })
        .where(and(eq(habits.id, id), eq(habits.userId, userId)))
    )
  );

  return c.json({ data: { success: true } });
});

export { habitsRouter };
