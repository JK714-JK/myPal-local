import OpenAI from 'openai';
import type { Task, Habit } from '@mypal/types';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface TimerContext {
  status: string;
  taskTitle: string | null;
  remainingSeconds: number;
}

export function buildSystemPrompt(
  tasks: Task[],
  habits: Habit[],
  timerState: TimerContext | null
): string {
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(
    (t) =>
      t.status !== 'done' &&
      t.deadline &&
      new Date(t.deadline).toISOString().split('T')[0] <= today
  );

  const tasksSummary = tasks
    .slice(0, 20)
    .map((t) => `- ID: ${t.id}, Title: "${t.title}", Status: ${t.status}, Priority: ${t.priority ?? 'none'}, Deadline: ${t.deadline ? new Date(t.deadline).toLocaleDateString() : 'none'}`)
    .join('\n');

  const habitsSummary = habits
    .slice(0, 20)
    .map((h) => `- ID: ${h.id}, Name: "${h.name}"`)
    .join('\n');

  const timerSummary = timerState
    ? `Timer is ${timerState.status}${timerState.taskTitle ? ` on task "${timerState.taskTitle}"` : ''}, ${Math.floor(timerState.remainingSeconds / 60)}:${String(timerState.remainingSeconds % 60).padStart(2, '0')} remaining.`
    : 'No timer active.';

  return `You are myPal, a personal productivity assistant. Today is ${today}.

You help users manage tasks, habits, and their Pomodoro timer using natural language commands.

CURRENT CONTEXT:
Timer: ${timerSummary}

Active Tasks (up to 20):
${tasksSummary || 'No tasks.'}

Active Habits (up to 20):
${habitsSummary || 'No habits.'}

INSTRUCTIONS:
- Respond with a JSON object containing "type", "payload", and "message" fields.
- "message" should be a short, friendly confirmation of what you did or are doing.
- "type" must be one of: create_task, update_task, complete_task, start_pomodoro, stop_pomodoro, checkin_habit, list_tasks, summarize, unknown.
- For "unknown" type, set "message" to a helpful response or clarifying question.
- Parse dates relative to today (${today}). "tomorrow" = ${new Date(Date.now() + 86400000).toISOString().split('T')[0]}, "friday" = next Friday, etc.
- Keep responses brief and action-oriented.

ACTION SCHEMAS:
- create_task: { title: string, deadline?: "YYYY-MM-DDTHH:mm:ssZ", priority?: "low"|"medium"|"high", urgent?: boolean, important?: boolean }
- update_task: { taskId: string, fields: { title?, status?, priority?, deadline?, urgent?, important? } }
- complete_task: { taskId: string }
- start_pomodoro: { taskId: string }
- stop_pomodoro: {}
- checkin_habit: { habitId: string }
- list_tasks: { filter?: "today"|"overdue"|"all" }
- summarize: {}
- unknown: {}

EXAMPLES:
User: "Add task Buy groceries by Friday"
Response: {"type":"create_task","payload":{"title":"Buy groceries","deadline":"2026-04-03T23:59:00Z"},"message":"Created task 'Buy groceries' due Friday."}

User: "Mark Review PR as done"
Response: {"type":"complete_task","payload":{"taskId":"<matched-task-id>"},"message":"Marked 'Review PR' as done."}

User: "Start pomodoro on Buy groceries"
Response: {"type":"start_pomodoro","payload":{"taskId":"<matched-task-id>"},"message":"Started a Pomodoro on 'Buy groceries'. Focus time!"}

Always respond with valid JSON only. No markdown, no explanation outside the JSON.`;
}
