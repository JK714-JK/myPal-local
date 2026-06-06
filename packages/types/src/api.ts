import type { Task, TimeLog, Habit, HabitCheckin, HabitWithStats, Goal, Milestone, GoalWithDetails, User } from './entities';

// ─── Generic response wrapper ─────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ─── Auth ──────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  deadline?: string;
  checklist?: { text: string; completed: boolean }[];
  notes?: string;
  urgent?: boolean;
  important?: boolean;
  goalId?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  deadline?: string | null;
  checklist?: { text: string; completed: boolean }[];
  notes?: string;
  urgent?: boolean;
  important?: boolean;
  goalId?: string | null;
}

export interface TasksListParams {
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  upcoming?: '7d';
  view?: 'matrix';
  from?: string;
  to?: string;
  goalId?: string;
}

// ─── Time Logs ────────────────────────────────────────────────────────────────

export interface CreateTimeLogRequest {
  taskId: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  type: 'pomodoro' | 'manual';
}

export interface UpdateTimeLogRequest {
  startedAt?: string;
  endedAt?: string;
  durationMinutes?: number;
}

export interface ProductivityAnalytics {
  totalPomodoros: number;
  totalMinutes: number;
  pomodoroStreak: number;
  dailyBreakdown: {
    date: string;
    pomodoros: number;
    minutes: number;
  }[];
  topTasks: {
    taskId: string;
    title: string;
    minutes: number;
  }[];
}

// ─── Habits ───────────────────────────────────────────────────────────────────

export interface CreateHabitRequest {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface UpdateHabitRequest {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  order?: number;
  archived?: boolean;
}

export interface ReorderHabitsRequest {
  orderedIds: string[];
}

// ─── Goals ────────────────────────────────────────────────────────────────────

export interface CreateGoalRequest {
  title: string;
  description?: string;
  targetDate?: string;
  color?: string;
}

export interface UpdateGoalRequest {
  title?: string;
  description?: string;
  targetDate?: string | null;
  status?: 'active' | 'completed' | 'archived';
  color?: string;
}

export interface CreateMilestoneRequest {
  title: string;
  order?: number;
}

export interface UpdateMilestoneRequest {
  title?: string;
  completed?: boolean;
  order?: number;
}
