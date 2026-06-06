'use client';

import { useState } from 'react';
import { Flame, Edit, Trash2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { HabitWithStats } from '@mypal/types';

interface HabitCardProps {
  habit: HabitWithStats;
  onCheckin: (habitId: string) => void;
  onUncheckin: (habitId: string) => void;
  onEdit: (habit: HabitWithStats) => void;
  onDelete: (habitId: string) => void;
  dragHandleProps?: Record<string, unknown>;
}

export function HabitCard({
  habit,
  onCheckin,
  onUncheckin,
  onEdit,
  onDelete,
  dragHandleProps,
}: HabitCardProps) {
  const [animating, setAnimating] = useState(false);

  const handleToggle = async () => {
    setAnimating(true);
    if (habit.checkedToday) {
      const today = new Date().toISOString().split('T')[0];
      await onUncheckin(habit.id);
    } else {
      await onCheckin(habit.id);
    }
    setTimeout(() => setAnimating(false), 300);
  };

  return (
    <div className="group flex items-center gap-3 rounded-lg border bg-card p-4 hover:shadow-sm transition-shadow">
      <div {...(dragHandleProps as any)} className="cursor-grab text-muted-foreground hover:text-foreground">
        <GripVertical className="h-4 w-4" />
      </div>

      <button
        onClick={handleToggle}
        className={cn(
          'h-10 w-10 shrink-0 rounded-full border-2 flex items-center justify-center transition-all duration-300',
          habit.checkedToday
            ? 'border-transparent bg-green-500 text-white scale-110'
            : 'border-current hover:scale-110',
          animating && 'animate-check-bounce',
          !habit.checkedToday && 'hover:bg-green-50 text-muted-foreground'
        )}
        style={{ color: !habit.checkedToday ? habit.color ?? undefined : undefined }}
        title={habit.checkedToday ? 'Uncheck' : 'Check in'}
      >
        {habit.icon ? (
          <span className="text-lg">{habit.icon}</span>
        ) : habit.checkedToday ? (
          <svg viewBox="0 0 14 14" fill="currentColor" className="h-5 w-5">
            <path d="M11.6 3.6l-5.6 5.6-2.6-2.6-1.4 1.4 4 4 7-7z" />
          </svg>
        ) : (
          <div
            className="h-4 w-4 rounded-full border-2 border-current"
            style={{ borderColor: habit.color ?? undefined }}
          />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={cn('text-sm font-medium', habit.checkedToday && 'text-muted-foreground')}>
            {habit.name}
          </p>
          {habit.currentStreak > 0 && (
            <span className="inline-flex items-center gap-0.5 text-xs text-orange-500">
              <Flame className="h-3 w-3" />
              {habit.currentStreak}
            </span>
          )}
        </div>
        {habit.description && (
          <p className="text-xs text-muted-foreground truncate">{habit.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-muted-foreground">
            {habit.completionRate30d}% last 30d
          </span>
          {habit.longestStreak > 0 && (
            <span className="text-xs text-muted-foreground">
              Best: {habit.longestStreak}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onEdit(habit)}
        >
          <Edit className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive"
          onClick={() => onDelete(habit.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
