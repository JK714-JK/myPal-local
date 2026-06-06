'use client';

import { useState } from 'react';
import { Calendar, Flag, CheckSquare, Play, MoreVertical, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn, formatDate, isOverdue } from '@/lib/utils';
import type { Task } from '@mypal/types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (task: Task) => void;
  onStartPomodoro?: (task: Task) => void;
  compact?: boolean;
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200',
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
  onStartPomodoro,
  compact = false,
}: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const overdue = isOverdue(task.deadline) && task.status !== 'done';
  const checklistDone = task.checklist.filter((i) => i.completed).length;
  const checklistTotal = task.checklist.length;

  return (
    <div
      className={cn(
        'group relative rounded-lg border bg-card p-3 shadow-sm transition-all hover:shadow-md',
        task.status === 'done' && 'opacity-60',
        overdue && task.status !== 'done' && 'border-red-300'
      )}
    >
      <div className="flex items-start gap-2">
        <button
          onClick={() => onToggleComplete(task)}
          className={cn(
            'mt-0.5 h-4 w-4 shrink-0 rounded border-2 transition-colors',
            task.status === 'done'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground hover:border-primary'
          )}
        >
          {task.status === 'done' && (
            <svg viewBox="0 0 14 14" fill="currentColor" className="h-3 w-3 text-white">
              <path d="M11.6 3.6l-5.6 5.6-2.6-2.6-1.4 1.4 4 4 7-7z" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'text-sm font-medium leading-tight',
              task.status === 'done' && 'line-through text-muted-foreground'
            )}
          >
            {task.title}
          </p>

          {!compact && task.description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{task.description}</p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {task.priority && (
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-1.5 py-0.5 text-xs',
                  priorityColors[task.priority] ?? ''
                )}
              >
                <Flag className="mr-1 h-2.5 w-2.5" />
                {task.priority}
              </span>
            )}

            {task.deadline && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 text-xs',
                  overdue ? 'text-red-500 font-medium' : 'text-muted-foreground'
                )}
              >
                <Calendar className="h-3 w-3" />
                {formatDate(task.deadline)}
              </span>
            )}

            {checklistTotal > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <CheckSquare className="h-3 w-3" />
                {checklistDone}/{checklistTotal}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onStartPomodoro && task.status !== 'done' && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onStartPomodoro(task)}
              title="Start Pomodoro"
            >
              <Play className="h-3 w-3" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onEdit(task)}
          >
            <Edit className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-destructive hover:text-destructive"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
