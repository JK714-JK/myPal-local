'use client';

import { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TaskCard } from '@/components/tasks/TaskCard';
import { cn } from '@/lib/utils';
import type { Task, TaskQuadrant } from '@mypal/types';

interface MatrixQuadrantProps {
  quadrant: TaskQuadrant;
  label: string;
  action: string;
  color: string;
  bgColor: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (task: Task) => void;
  onAddTask: (title: string) => void;
}

export function MatrixQuadrant({
  quadrant,
  label,
  action,
  color,
  bgColor,
  tasks,
  onEdit,
  onDelete,
  onToggleComplete,
  onAddTask,
}: MatrixQuadrantProps) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    onAddTask(newTitle.trim());
    setNewTitle('');
    setAdding(false);
  };

  return (
    <div className={cn('flex flex-col rounded-xl border-2 overflow-hidden', color)}>
      <div className={cn('px-4 py-3', bgColor)}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm">{quadrant}: {label}</h3>
            <p className="text-xs opacity-75">{action}</p>
          </div>
          <span className="rounded-full bg-white/30 px-2 py-0.5 text-xs font-medium">
            {tasks.length}
          </span>
        </div>
      </div>

      <Droppable droppableId={quadrant}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              'flex-1 p-3 space-y-2 min-h-[150px] transition-colors',
              snapshot.isDraggingOver && 'bg-accent/30'
            )}
          >
            {tasks.map((task, index) => (
              <Draggable key={task.id} draggableId={task.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={cn(snapshot.isDragging && 'opacity-80')}
                  >
                    <TaskCard
                      task={task}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onToggleComplete={onToggleComplete}
                      compact
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}

            {adding ? (
              <div className="flex gap-1 mt-2">
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Task title..."
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAdd();
                    if (e.key === 'Escape') setAdding(false);
                  }}
                  className="h-8 text-xs"
                />
                <Button size="sm" className="h-8" onClick={handleAdd}>
                  Add
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8"
                  onClick={() => setAdding(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setAdding(true)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors w-full px-1 py-0.5 rounded"
              >
                <Plus className="h-3 w-3" />
                Add task
              </button>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
