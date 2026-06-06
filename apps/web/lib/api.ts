import type {
  Task, TimeLog, Habit, HabitCheckin, HabitWithStats,
  Goal, GoalWithDetails, Milestone,
  CreateTaskRequest, UpdateTaskRequest, TasksListParams,
  CreateTimeLogRequest, UpdateTimeLogRequest, ProductivityAnalytics,
  CreateHabitRequest, UpdateHabitRequest,
  CreateGoalRequest, UpdateGoalRequest,
  CreateMilestoneRequest, UpdateMilestoneRequest,
  AuthResponse, LoginRequest, RegisterRequest,
  AssistantMessageRequest, AssistantMessageResponse,
} from '@mypal/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error ?? err.message ?? 'Request failed');
  }

  const json = await res.json();
  return json.data as T;
}

// ─── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (data: LoginRequest, token?: string) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }, token),
  register: (data: RegisterRequest, token?: string) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }, token),
  logout: (token?: string) =>
    request<{ message: string }>('/api/auth/logout', { method: 'POST' }, token),
  me: (token?: string) =>
    request<AuthResponse['user']>('/api/auth/me', {}, token),
};

// ─── Tasks ────────────────────────────────────────────────────────────────────

export const tasksApi = {
  list: (params: TasksListParams = {}, token?: string) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<Task[]>(`/api/tasks${qs ? `?${qs}` : ''}`, {}, token);
  },
  get: (id: string, token?: string) =>
    request<Task>(`/api/tasks/${id}`, {}, token),
  create: (data: CreateTaskRequest, token?: string) =>
    request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: UpdateTaskRequest, token?: string) =>
    request<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  delete: (id: string, token?: string) =>
    request<{ id: string }>(`/api/tasks/${id}`, { method: 'DELETE' }, token),
  updateChecklist: (id: string, checklist: Task['checklist'], token?: string) =>
    request<Task>(`/api/tasks/${id}/checklist`, {
      method: 'PATCH',
      body: JSON.stringify({ checklist }),
    }, token),
};

// ─── Time Logs ────────────────────────────────────────────────────────────────

export const timeLogsApi = {
  list: (params: { taskId?: string; from?: string; to?: string } = {}, token?: string) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<TimeLog[]>(`/api/time-logs${qs ? `?${qs}` : ''}`, {}, token);
  },
  create: (data: CreateTimeLogRequest, token?: string) =>
    request<TimeLog>('/api/time-logs', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: UpdateTimeLogRequest, token?: string) =>
    request<TimeLog>(`/api/time-logs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  delete: (id: string, token?: string) =>
    request<{ id: string }>(`/api/time-logs/${id}`, { method: 'DELETE' }, token),
  getAnalytics: (period: 'week' | 'month' = 'week', token?: string) =>
    request<ProductivityAnalytics>(`/api/analytics/productivity?period=${period}`, {}, token),
};

// ─── Habits ───────────────────────────────────────────────────────────────────

export const habitsApi = {
  list: (token?: string) =>
    request<HabitWithStats[]>('/api/habits', {}, token),
  create: (data: CreateHabitRequest, token?: string) =>
    request<Habit>('/api/habits', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: UpdateHabitRequest, token?: string) =>
    request<Habit>(`/api/habits/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  delete: (id: string, token?: string) =>
    request<{ id: string }>(`/api/habits/${id}`, { method: 'DELETE' }, token),
  reorder: (orderedIds: string[], token?: string) =>
    request<{ success: boolean }>('/api/habits/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds }),
    }, token),
  getCheckins: (habitId: string, params: { from?: string; to?: string } = {}, token?: string) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<HabitCheckin[]>(`/api/habits/${habitId}/checkins${qs ? `?${qs}` : ''}`, {}, token);
  },
  checkin: (habitId: string, date?: string, token?: string) =>
    request<HabitCheckin>(`/api/habits/${habitId}/checkins`, {
      method: 'POST',
      body: JSON.stringify({ date }),
    }, token),
  uncheckin: (habitId: string, date: string, token?: string) =>
    request<{ id: string }>(`/api/habits/${habitId}/checkins/${date}`, { method: 'DELETE' }, token),
};

// ─── Goals ────────────────────────────────────────────────────────────────────

export const goalsApi = {
  list: (params: { status?: string } = {}, token?: string) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<(Goal & { progress: number })[]>(`/api/goals${qs ? `?${qs}` : ''}`, {}, token);
  },
  get: (id: string, token?: string) =>
    request<GoalWithDetails>(`/api/goals/${id}`, {}, token),
  create: (data: CreateGoalRequest, token?: string) =>
    request<Goal & { progress: number }>('/api/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
  update: (id: string, data: UpdateGoalRequest, token?: string) =>
    request<Goal>(`/api/goals/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  delete: (id: string, token?: string) =>
    request<{ id: string }>(`/api/goals/${id}`, { method: 'DELETE' }, token),
  createMilestone: (goalId: string, data: CreateMilestoneRequest, token?: string) =>
    request<Milestone>(`/api/goals/${goalId}/milestones`, {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
  updateMilestone: (goalId: string, milestoneId: string, data: UpdateMilestoneRequest, token?: string) =>
    request<Milestone>(`/api/goals/${goalId}/milestones/${milestoneId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }, token),
  deleteMilestone: (goalId: string, milestoneId: string, token?: string) =>
    request<{ id: string }>(`/api/goals/${goalId}/milestones/${milestoneId}`, {
      method: 'DELETE',
    }, token),
};

// ─── Assistant ────────────────────────────────────────────────────────────────

export const assistantApi = {
  sendMessage: (data: AssistantMessageRequest & { timerState?: object }, token?: string) =>
    request<AssistantMessageResponse & { actionType?: string; data?: unknown }>(
      '/api/assistant/message',
      { method: 'POST', body: JSON.stringify(data) },
      token
    ),
};
