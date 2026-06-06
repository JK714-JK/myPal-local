// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Task ─────────────────────────────────────────────────────────────────────

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface ChecklistItem {
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority?: TaskPriority;
  deadline?: Date | string;
  checklist: ChecklistItem[];
  notes?: string;
  urgent: boolean;
  important: boolean;
  goalId?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type TaskQuadrant = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export function getQuadrant(task: Pick<Task, 'urgent' | 'important'>): TaskQuadrant {
  if (task.urgent && task.important) return 'Q1';
  if (!task.urgent && task.important) return 'Q2';
  if (task.urgent && !task.important) return 'Q3';
  return 'Q4';
}

// ─── Time Log ─────────────────────────────────────────────────────────────────

export type TimeLogType = 'pomodoro' | 'manual';

export interface TimeLog {
  id: string;
  taskId: string;
  userId: string;
  startedAt: Date | string;
  endedAt: Date | string;
  durationMinutes: number;
  type: TimeLogType;
  createdAt: Date | string;
}

// ─── Timer State (client-side only) ──────────────────────────────────────────

export type TimerStatus = 'idle' | 'running' | 'paused' | 'break';
export type SessionType = 'work' | 'short_break' | 'long_break';

export interface TimerState {
  status: TimerStatus;
  taskId: string | null;
  taskTitle: string | null;
  remainingSeconds: number;
  pomodorosCompleted: number;
  sessionType: SessionType;
  workDuration: number;       // minutes
  shortBreakDuration: number; // minutes
  longBreakDuration: number;  // minutes
  startedAt: number | null;   // epoch ms
}

// ─── Habit ────────────────────────────────────────────────────────────────────

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  order: number;
  archived: boolean;
  createdAt: Date | string;
}

export interface HabitCheckin {
  id: string;
  habitId: string;
  userId: string;
  date: string; // ISO date: "2026-04-02"
  createdAt: Date | string;
}

export interface HabitWithStats extends Habit {
  checkedToday: boolean;
  currentStreak: number;
  longestStreak: number;
  completionRate30d: number;
}

// ─── Goal ─────────────────────────────────────────────────────────────────────

export type GoalStatus = 'active' | 'completed' | 'archived';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  targetDate?: string; // ISO date
  status: GoalStatus;
  color?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  completed: boolean;
  completedAt?: Date | string;
  order: number;
  createdAt: Date | string;
}

export interface GoalWithDetails extends Goal {
  milestones: Milestone[];
  linkedTasks: Task[];
  progress: number; // 0–100
}
