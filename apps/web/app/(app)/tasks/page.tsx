'use client';

import { useState, useEffect } from 'react';
import { Plus, List, Columns, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TaskList } from '@/components/tasks/TaskList';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { UpcomingView } from '@/components/tasks/UpcomingView';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useTasks } from '@/hooks/useTasks';
import { useTimerStore } from '@/lib/timer-store';
import type { Task, CreateTaskRequest, TaskStatus } from '@mypal/types';

export default function TasksPage() {
  const [view, setView] = useState<'list' | 'kanban' | 'upcoming'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('tasks-view') as any) ?? 'list';
    }
    return 'list';
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
  const { startTimer } = useTimerStore();

  const { tasks: upcomingTasks } = useTasks({ upcoming: '7d' });

  const handleViewChange = (v: string) => {
    setView(v as any);
    localStorage.setItem('tasks-view', v);
  };

  const handleSave = async (data: CreateTaskRequest) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await createTask(data);
    }
    setEditingTask(null);
  };

  const handleToggleComplete = async (task: Task) => {
    const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    await updateTask(task.id, { status: newStatus });
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    await updateTask(taskId, { status: newStatus });
  };

  const handleStartPomodoro = (task: Task) => {
    startTimer(task.id, task.title, 'work');
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this task?')) {
      await deleteTask(id);
    }
  };

  // Keyboard shortcut: N to create new task
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setEditingTask(null);
        setModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-muted-foreground">{tasks.length} tasks total</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          New Task
          <kbd className="hidden sm:inline-block rounded bg-primary-foreground/20 px-1.5 py-0.5 text-xs font-mono">
            N
          </kbd>
        </Button>
      </div>

      <Tabs value={view} onValueChange={handleViewChange} className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="list" className="gap-2">
            <List className="h-3.5 w-3.5" />
            List
          </TabsTrigger>
          <TabsTrigger value="kanban" className="gap-2">
            <Columns className="h-3.5 w-3.5" />
            Kanban
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="gap-2">
            <Calendar className="h-3.5 w-3.5" />
            Upcoming
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="flex-1 mt-4">
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : (
            <TaskList
              tasks={tasks}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleComplete={handleToggleComplete}
              onStartPomodoro={handleStartPomodoro}
            />
          )}
        </TabsContent>

        <TabsContent value="kanban" className="flex-1 mt-4">
          <KanbanBoard
            tasks={tasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            onStartPomodoro={handleStartPomodoro}
          />
        </TabsContent>

        <TabsContent value="upcoming" className="flex-1 mt-4">
          <UpcomingView
            tasks={upcomingTasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleComplete={handleToggleComplete}
            onStartPomodoro={handleStartPomodoro}
          />
        </TabsContent>
      </Tabs>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSave}
        task={editingTask}
      />
    </div>
  );
}
