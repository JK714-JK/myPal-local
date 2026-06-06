'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronLeft, Target, Calendar, CheckCircle, Archive, Edit, Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MilestoneList } from '@/components/goals/MilestoneList';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useGoal, useGoals } from '@/hooks/useGoals';
import { useTasks } from '@/hooks/useTasks';
import { formatDate } from '@/lib/utils';
import type { Task, CreateTaskRequest } from '@mypal/types';

export default function GoalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { goal, isLoading, createMilestone, updateMilestone, deleteMilestone } = useGoal(id);
  const { updateGoal, deleteGoal } = useGoals('active');
  const { tasks: allTasks, createTask, updateTask, deleteTask } = useTasks();

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const linkedTasks = allTasks.filter((t) => t.goalId === id);

  const handleToggleMilestone = async (milestoneId: string, completed: boolean) => {
    await updateMilestone(milestoneId, { completed });
  };

  const handleAddMilestone = async (title: string) => {
    await createMilestone({ title });
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    await deleteMilestone(milestoneId);
  };

  const handleMarkComplete = async () => {
    await updateGoal(id, { status: 'completed' });
    router.push('/goals');
  };

  const handleArchive = async () => {
    if (confirm('Archive this goal?')) {
      await updateGoal(id, { status: 'archived' });
      router.push('/goals');
    }
  };

  const handleDelete = async () => {
    if (confirm('Permanently delete this goal? Linked tasks will be unlinked.')) {
      await deleteGoal(id);
      router.push('/goals');
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm('Delete this task?')) {
      await deleteTask(taskId);
    }
  };

  const handleToggleTask = async (task: Task) => {
    await updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' });
  };

  const handleSaveTask = async (data: CreateTaskRequest) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await createTask({ ...data, goalId: id });
    }
    setEditingTask(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Goal not found.</p>
        <Link href="/goals" className="text-primary hover:underline text-sm mt-2 inline-block">
          Back to Goals
        </Link>
      </div>
    );
  }

  const completedTasks = linkedTasks.filter((t) => t.status === 'done').length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/goals">
          <Button variant="ghost" size="icon" className="mt-0.5">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {goal.color && (
              <div className="h-4 w-4 rounded-full shrink-0" style={{ backgroundColor: goal.color }} />
            )}
            <h1 className="text-2xl font-bold truncate">{goal.title}</h1>
            <Badge variant="outline" className="shrink-0">
              {goal.status}
            </Badge>
          </div>
          {goal.description && (
            <p className="text-muted-foreground text-sm">{goal.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleMarkComplete}
          >
            <CheckCircle className="h-4 w-4" />
            Complete
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleArchive}
          >
            <Archive className="h-4 w-4" />
            Archive
          </Button>
        </div>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm font-bold">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} className="h-3" />
          {goal.targetDate && (
            <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              Target: {formatDate(goal.targetDate)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Milestones</CardTitle>
        </CardHeader>
        <CardContent>
          <MilestoneList
            milestones={goal.milestones ?? []}
            onToggle={handleToggleMilestone}
            onAdd={handleAddMilestone}
            onDelete={handleDeleteMilestone}
          />
        </CardContent>
      </Card>

      {/* Linked tasks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">
            Linked Tasks
            <span className="ml-2 text-muted-foreground text-sm font-normal">
              {completedTasks}/{linkedTasks.length} done
            </span>
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            className="gap-1"
            onClick={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add task
          </Button>
        </CardHeader>
        <CardContent>
          {linkedTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tasks linked to this goal yet.
            </p>
          ) : (
            <div className="space-y-2">
              {linkedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onToggleComplete={handleToggleTask}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger zone */}
      <div className="border border-destructive/30 rounded-lg p-4">
        <h3 className="text-sm font-medium text-destructive mb-2">Danger zone</h3>
        <Button variant="destructive" size="sm" onClick={handleDelete}>
          Delete goal
        </Button>
      </div>

      <TaskModal
        open={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
}
