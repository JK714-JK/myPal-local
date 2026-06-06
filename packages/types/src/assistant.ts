export type AssistantActionType =
  | 'create_task'
  | 'update_task'
  | 'complete_task'
  | 'start_pomodoro'
  | 'stop_pomodoro'
  | 'checkin_habit'
  | 'list_tasks'
  | 'summarize'
  | 'unknown';

export interface AssistantAction {
  type: AssistantActionType;
  payload: Record<string, unknown>;
  message: string;
}

export interface AssistantMessageRequest {
  message: string;
  sessionHistory: { role: 'user' | 'assistant'; content: string }[];
}

export interface AssistantMessageResponse {
  message: string;
  actionTaken?: string;
  data?: unknown;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  actionTaken?: string;
}
