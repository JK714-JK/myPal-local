'use client';

import { TaskCard } from './TaskCard';
import type { Task } from '@mypal/types';
import { cn } from '@/lib/utils';

interface UpcomingViewProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (task: Task) => void;
  onStartPomodoro?: (task: Task) => void;
}

function groupByDay(tasks: Task[]) {
  const groups = new Map<string, Task[]>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Generate the next 7 days
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getTime() + i * 86400000);
    groups.set(d.toISOString().split('T')[0], []);
  }

  for (const task of tasks) {
    if (!task.deadline) continue;
    const key = new Date(task.deadline).toISOString().split('T')[0];
    if (groups.has(key)) {
      groups.get(key)!.push(task);
    }
  }

  return groups;
}

const DAY_NAMES = ['Today', 'Tomorrow', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getDayLabel(dateStr: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  const diffDays = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

export function UpcomingView({
  tasks,
  onEdit,
  onDelete,
  onToggleComplete,
  onStartPomodoro,
}: UpcomingViewProps) {
  const groups = groupByDay(tasks);
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {[...groups.entries()].map(([date, dateTasks]) => (
        <div key={date}>
          <div className="mb-2 flex items-center gap-3">
            <h3
              className={cn(
                'text-sm font-semibold',
                date === today ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              {getDayLabel(date)}
            </h3>
            <div className="flex-1 border-t" />
            <span className="text-xs text-muted-foreground">{dateTasks.length} tasks</span>
          </div>
          {dateTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground pl-2">No tasks due</p>
          ) : (
            <div className="space-y-2">
              {dateTasks.map((task) => (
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
          )}
        </div>
      ))}
    </div>
  );
}
