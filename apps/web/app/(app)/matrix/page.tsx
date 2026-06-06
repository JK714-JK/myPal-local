'use client';

import { useState } from 'react';
import { MatrixBoard } from '@/components/matrix/MatrixBoard';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskQuadrant, CreateTaskRequest } from '@mypal/types';

const quadrantToFlags: Record<TaskQuadrant, { urgent: boolean; important: boolean }> = {
  Q1: { urgent: true, important: true },
  Q2: { urgent: false, important: true },
  Q3: { urgent: true, important: false },
  Q4: { urgent: false, important: false },
};

export default function MatrixPage() {
  const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultQuadrant, setDefaultQuadrant] = useState<TaskQuadrant>('Q2');

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this task?')) {
      await deleteTask(id);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    await updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' });
  };

  const handleMoveToQuadrant = async (taskId: string, quadrant: TaskQuadrant) => {
    const flags = quadrantToFlags[quadrant];
    await updateTask(taskId, flags);
  };

  const handleAddTask = (quadrant: TaskQuadrant, title: string) => {
    const flags = quadrantToFlags[quadrant];
    createTask({ title, ...flags });
  };

  const handleSave = async (data: CreateTaskRequest) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      const flags = quadrantToFlags[defaultQuadrant];
      await createTask({ ...data, ...flags });
    }
    setEditingTask(null);
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div>
        <h1 className="text-2xl font-bold">Eisenhower Matrix</h1>
        <p className="text-sm text-muted-foreground">
          Prioritize tasks by urgency and importance
        </p>
      </div>

      <div className="flex gap-4 text-xs text-muted-foreground items-center">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-sm bg-red-200 border border-red-300" />
          Q1 — Urgent &amp; Important: Do immediately
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-sm bg-blue-200 border border-blue-300" />
          Q2 — Not Urgent &amp; Important: Schedule
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-sm bg-yellow-200 border border-yellow-300" />
          Q3 — Urgent &amp; Not Important: Delegate
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-sm bg-gray-200 border border-gray-300" />
          Q4 — Neither: Eliminate
        </div>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading tasks...</div>
      ) : (
        <div className="flex-1 min-h-0">
          <MatrixBoard
            tasks={tasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleComplete={handleToggleComplete}
            onMoveToQuadrant={handleMoveToQuadrant}
            onAddTask={handleAddTask}
          />
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSave}
        task={editingTask}
        defaultUrgent={quadrantToFlags[defaultQuadrant].urgent}
        defaultImportant={quadrantToFlags[defaultQuadrant].important}
      />
    </div>
  );
}
