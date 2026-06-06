'use client';

import { TaskCard } from './TaskCard';
import type { Task } from '@mypal/types';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (task: Task) => void;
  onStartPomodoro?: (task: Task) => void;
}

export function TaskList({ tasks, onEdit, onDelete, onToggleComplete, onStartPomodoro }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
        No tasks yet. Create one!
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleComplete={onToggleComplete}
          onStartPomodoro={onStartPomodoro}
        />
      ))}
    </div>
  );
}
