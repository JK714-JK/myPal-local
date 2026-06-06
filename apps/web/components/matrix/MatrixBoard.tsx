'use client';

import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { MatrixQuadrant } from './MatrixQuadrant';
import type { Task, TaskQuadrant } from '@mypal/types';
import { getQuadrant } from '@mypal/types';

interface MatrixBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (task: Task) => void;
  onMoveToQuadrant: (taskId: string, quadrant: TaskQuadrant) => void;
  onAddTask: (quadrant: TaskQuadrant, title: string) => void;
}

const quadrantConfig = {
  Q1: {
    label: 'Do First',
    action: 'Act immediately',
    color: 'border-red-300',
    bgColor: 'bg-red-100 text-red-800',
  },
  Q2: {
    label: 'Schedule',
    action: 'Plan and invest time',
    color: 'border-blue-300',
    bgColor: 'bg-blue-100 text-blue-800',
  },
  Q3: {
    label: 'Delegate',
    action: 'Minimize or delegate',
    color: 'border-yellow-300',
    bgColor: 'bg-yellow-100 text-yellow-800',
  },
  Q4: {
    label: 'Eliminate',
    action: 'Remove or defer',
    color: 'border-gray-300',
    bgColor: 'bg-gray-100 text-gray-800',
  },
};

const quadrantToFlags: Record<TaskQuadrant, { urgent: boolean; important: boolean }> = {
  Q1: { urgent: true, important: true },
  Q2: { urgent: false, important: true },
  Q3: { urgent: true, important: false },
  Q4: { urgent: false, important: false },
};

export function MatrixBoard({
  tasks,
  onEdit,
  onDelete,
  onToggleComplete,
  onMoveToQuadrant,
  onAddTask,
}: MatrixBoardProps) {
  const incompleteTasks = tasks.filter((t) => t.status !== 'done');

  const getTasksForQuadrant = (q: TaskQuadrant) =>
    incompleteTasks
      .filter((t) => getQuadrant(t) === q)
      .sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      });

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const taskId = result.draggableId;
    const destQuadrant = result.destination.droppableId as TaskQuadrant;
    onMoveToQuadrant(taskId, destQuadrant);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-2 grid-rows-2 gap-4 h-full">
        <div className="flex flex-col">
          <div className="text-center text-xs font-medium text-muted-foreground mb-2">
            URGENT
          </div>
          <MatrixQuadrant
            quadrant="Q1"
            {...quadrantConfig.Q1}
            tasks={getTasksForQuadrant('Q1')}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleComplete={onToggleComplete}
            onAddTask={(title) => onAddTask('Q1', title)}
          />
        </div>

        <div className="flex flex-col">
          <div className="text-center text-xs font-medium text-muted-foreground mb-2">
            NOT URGENT
          </div>
          <MatrixQuadrant
            quadrant="Q2"
            {...quadrantConfig.Q2}
            tasks={getTasksForQuadrant('Q2')}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleComplete={onToggleComplete}
            onAddTask={(title) => onAddTask('Q2', title)}
          />
        </div>

        <MatrixQuadrant
          quadrant="Q3"
          {...quadrantConfig.Q3}
          tasks={getTasksForQuadrant('Q3')}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleComplete={onToggleComplete}
          onAddTask={(title) => onAddTask('Q3', title)}
        />

        <MatrixQuadrant
          quadrant="Q4"
          {...quadrantConfig.Q4}
          tasks={getTasksForQuadrant('Q4')}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleComplete={onToggleComplete}
          onAddTask={(title) => onAddTask('Q4', title)}
        />
      </div>

      <div className="flex items-center gap-2 mt-2">
        <div className="text-xs text-muted-foreground rotate-180 writing-mode-vertical" style={{ writingMode: 'vertical-lr' }}>
          IMPORTANT
        </div>
      </div>
    </DragDropContext>
  );
}
