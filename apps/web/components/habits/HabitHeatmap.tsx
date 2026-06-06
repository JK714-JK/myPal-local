'use client';

import { useHabitCheckins } from '@/hooks/useHabits';
import { cn } from '@/lib/utils';
import type { HabitWithStats } from '@mypal/types';

interface HabitHeatmapProps {
  habit: HabitWithStats;
}

export function HabitHeatmap({ habit }: HabitHeatmapProps) {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 12 * 7 * 86400000);
  const from = startDate.toISOString().split('T')[0];
  const to = endDate.toISOString().split('T')[0];

  const { data: checkins } = useHabitCheckins(habit.id, from, to);
  const checkinSet = new Set(checkins?.map((c) => c.date) ?? []);

  // Build grid: 12 weeks x 7 days
  const weeks: Date[][] = [];
  let current = new Date(startDate);
  // Align to Sunday
  const dayOfWeek = current.getDay();
  current.setDate(current.getDate() - dayOfWeek);

  while (current <= endDate) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
  }

  const color = habit.color ?? '#22c55e';

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => {
              const dateStr = day.toISOString().split('T')[0];
              const isChecked = checkinSet.has(dateStr);
              const isFuture = day > endDate;
              const isBeforeStart = day < startDate;

              return (
                <div
                  key={di}
                  className={cn(
                    'h-3 w-3 rounded-sm',
                    isFuture || isBeforeStart
                      ? 'bg-transparent'
                      : isChecked
                      ? 'opacity-90'
                      : 'bg-muted'
                  )}
                  style={isChecked && !isFuture && !isBeforeStart ? { backgroundColor: color } : undefined}
                  title={dateStr}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="h-3 w-3 rounded-sm bg-muted" />
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: color, opacity: 0.4 }} />
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
        <span>More</span>
      </div>
    </div>
  );
}
