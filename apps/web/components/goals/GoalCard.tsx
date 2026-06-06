'use client';

import Link from 'next/link';
import { Calendar, Target, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { cn, formatDate, isDueSoon } from '@/lib/utils';
import type { Goal } from '@mypal/types';

interface GoalCardProps {
  goal: Goal & { progress: number };
  onEdit: (goal: Goal & { progress: number }) => void;
  onDelete: (id: string) => void;
}

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const dueSoon = goal.targetDate ? isDueSoon(goal.targetDate) : false;
  const dueVeryClose = goal.targetDate ? isDueSoon(goal.targetDate, 3) : false;

  return (
    <Card
      className={cn(
        'group hover:shadow-md transition-shadow',
        dueVeryClose && 'border-amber-400',
        dueSoon && !dueVeryClose && 'border-yellow-300'
      )}
      style={goal.color ? { borderLeftColor: goal.color, borderLeftWidth: 4 } : undefined}
    >
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link href={`/goals/${goal.id}`} className="hover:underline">
              <h3 className="font-semibold text-sm truncate">{goal.title}</h3>
            </Link>
            {goal.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                {goal.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onEdit(goal)}
            >
              <Edit className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
              onClick={() => onDelete(goal.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} className="h-2" />
        </div>

        {goal.targetDate && (
          <div
            className={cn(
              'mt-2 flex items-center gap-1 text-xs',
              dueVeryClose
                ? 'text-amber-600 font-medium'
                : dueSoon
                ? 'text-yellow-600'
                : 'text-muted-foreground'
            )}
          >
            <Calendar className="h-3 w-3" />
            Due {formatDate(goal.targetDate)}
            {dueVeryClose && ' · Due soon!'}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
