'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { Milestone } from '@mypal/types';

interface MilestoneListProps {
  milestones: Milestone[];
  onToggle: (milestoneId: string, completed: boolean) => void;
  onAdd: (title: string) => void;
  onDelete: (milestoneId: string) => void;
}

export function MilestoneList({ milestones, onToggle, onAdd, onDelete }: MilestoneListProps) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    onAdd(newTitle.trim());
    setNewTitle('');
    setAdding(false);
  };

  return (
    <div className="space-y-2">
      {milestones
        .sort((a, b) => a.order - b.order)
        .map((milestone) => (
          <div key={milestone.id} className="group flex items-center gap-2 py-1">
            <Checkbox
              checked={milestone.completed}
              onCheckedChange={(v) => onToggle(milestone.id, Boolean(v))}
            />
            <span
              className={cn(
                'flex-1 text-sm',
                milestone.completed && 'line-through text-muted-foreground'
              )}
            >
              {milestone.title}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
              onClick={() => onDelete(milestone.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}

      {adding ? (
        <div className="flex gap-2 mt-2">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Milestone title..."
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') setAdding(false);
            }}
          />
          <Button size="sm" onClick={handleAdd}>
            Add
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAdding(false)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Add milestone
        </button>
      )}
    </div>
  );
}
