import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, tasks, habits, habitCheckins } from '@mypal/db';
import { eq, and } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth';
import { openai, buildSystemPrompt } from '../lib/openai';
import type { AssistantAction } from '@mypal/types';

const assistantRouter = new Hono();
assistantRouter.use('*', authMiddleware);

const messageSchema = z.object({
  message: z.string().min(1).max(2000),
  sessionHistory: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      })
    )
    .default([]),
  timerState: z
    .object({
      status: z.string(),
      taskTitle: z.string().nullable(),
      remainingSeconds: z.number(),
    })
    .optional(),
});

assistantRouter.post('/message', zValidator('json', messageSchema), async (c) => {
  const userId = c.get('userId');
  const { message, sessionHistory, timerState } = c.req.valid('json');

  // Fetch context
  const userTasks = await db.select().from(tasks).where(eq(tasks.userId, userId));
  const userHabits = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, userId), eq(habits.archived, false)));

  const systemPrompt = buildSystemPrompt(
    userTasks as any,
    userHabits as any,
    timerState ?? null
  );

  // Build messages for OpenAI
  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: systemPrompt },
    ...sessionHistory.slice(-10).map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: message },
  ];

  let action: AssistantAction;
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.2,
      max_tokens: 500,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices[0]?.message?.content ?? '{}';
    action = JSON.parse(raw) as AssistantAction;
  } catch (e) {
    return c.json({
      data: {
        message: "I'm having trouble connecting to my AI brain right now. Please try again.",
        actionTaken: undefined,
        data: undefined,
      },
    });
  }

  // Execute the action server-side
  let actionTaken: string | undefined;
  let resultData: unknown;

  try {
    switch (action.type) {
      case 'create_task': {
        const payload = action.payload as {
          title: string;
          deadline?: string;
          priority?: 'low' | 'medium' | 'high';
          urgent?: boolean;
          important?: boolean;
        };
        const [newTask] = await db
          .insert(tasks)
          .values({
            userId,
            title: payload.title,
            deadline: payload.deadline ? new Date(payload.deadline) : undefined,
            priority: payload.priority,
            urgent: payload.urgent ?? false,
            important: payload.important ?? false,
            status: 'todo',
            checklist: [],
          })
          .returning();
        actionTaken = 'task_created';
        resultData = newTask;
        break;
      }

      case 'complete_task': {
        const payload = action.payload as { taskId: string };
        const [updated] = await db
          .update(tasks)
          .set({ status: 'done', updatedAt: new Date() })
          .where(and(eq(tasks.id, payload.taskId), eq(tasks.userId, userId)))
          .returning();
        actionTaken = 'task_completed';
        resultData = updated;
        break;
      }

      case 'update_task': {
        const payload = action.payload as {
          taskId: string;
          fields: Record<string, unknown>;
        };
        const fieldsToUpdate: Record<string, unknown> = { ...payload.fields, updatedAt: new Date() };
        if (payload.fields.deadline) {
          fieldsToUpdate.deadline = new Date(payload.fields.deadline as string);
        }
        const [updated] = await db
          .update(tasks)
          .set(fieldsToUpdate)
          .where(and(eq(tasks.id, payload.taskId), eq(tasks.userId, userId)))
          .returning();
        actionTaken = 'task_updated';
        resultData = updated;
        break;
      }

      case 'checkin_habit': {
        const payload = action.payload as { habitId: string };
        const today = new Date().toISOString().split('T')[0];
        const [existing] = await db
          .select()
          .from(habitCheckins)
          .where(
            and(
              eq(habitCheckins.habitId, payload.habitId),
              eq(habitCheckins.userId, userId),
              eq(habitCheckins.date, today)
            )
          )
          .limit(1);

        if (!existing) {
          const [checkin] = await db
            .insert(habitCheckins)
            .values({ habitId: payload.habitId, userId, date: today })
            .returning();
          resultData = checkin;
        } else {
          resultData = existing;
        }
        actionTaken = 'habit_checked_in';
        break;
      }

      case 'list_tasks': {
        const payload = action.payload as { filter?: 'today' | 'overdue' | 'all' };
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        const filtered = userTasks.filter((t) => {
          if (t.status === 'done') return false;
          if (payload.filter === 'today' || payload.filter === 'overdue') {
            return t.deadline && new Date(t.deadline) <= today;
          }
          return true;
        });
        actionTaken = 'tasks_listed';
        resultData = filtered.slice(0, 10);
        break;
      }

      case 'summarize': {
        const today = new Date().toISOString().split('T')[0];
        const completedToday = userTasks.filter(
          (t) => t.status === 'done' && t.updatedAt && new Date(t.updatedAt).toISOString().split('T')[0] === today
        );
        const habitsCheckedToday = await db
          .select()
          .from(habitCheckins)
          .where(and(eq(habitCheckins.userId, userId), eq(habitCheckins.date, today)));

        resultData = {
          completedTasks: completedToday.length,
          habitsCheckedIn: habitsCheckedToday.length,
          totalHabits: userHabits.length,
        };
        actionTaken = 'summarized';
        break;
      }

      case 'start_pomodoro':
      case 'stop_pomodoro':
        // These are client-side actions; just return the action
        actionTaken = action.type === 'start_pomodoro' ? 'pomodoro_started' : 'pomodoro_stopped';
        resultData = action.payload;
        break;

      default:
        break;
    }
  } catch (e) {
    console.error('Action execution error:', e);
    return c.json({
      data: {
        message: 'I understood your request but encountered an error executing it. Please try again.',
        actionTaken: undefined,
        data: undefined,
      },
    });
  }

  return c.json({
    data: {
      message: action.message,
      actionTaken,
      data: resultData,
      actionType: action.type,
    },
  });
});

export { assistantRouter };
