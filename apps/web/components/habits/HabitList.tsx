'use client';

import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { HabitCard } from './HabitCard';
import type { HabitWithStats } from '@mypal/types';

interface HabitListProps {
  habits: HabitWithStats[];
  onCheckin: (habitId: string) => void;
  onUncheckin: (habitId: string, date: string) => void;
  onEdit: (habit: HabitWithStats) => void;
  onDelete: (habitId: string) => void;
  onReorder: (orderedIds: string[]) => void;
}

export function HabitList({
  habits,
  onCheckin,
  onUncheckin,
  onEdit,
  onDelete,
  onReorder,
}: HabitListProps) {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = [...habits];
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    onReorder(items.map((h) => h.id));
  };

  if (habits.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        No habits yet. Add your first one!
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="habits">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="space-y-2"
          >
            {habits.map((habit, index) => (
              <Draggable key={habit.id} draggableId={habit.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={snapshot.isDragging ? 'opacity-80' : ''}
                  >
                    <HabitCard
                      habit={habit}
                      onCheckin={onCheckin}
                      onUncheckin={(id) => {
                        const today = new Date().toISOString().split('T')[0];
                        onUncheckin(id, today);
                      }}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      dragHandleProps={provided.dragHandleProps as unknown as Record<string, unknown>}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
