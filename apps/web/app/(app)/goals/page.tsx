'use client';

import { useState, useEffect } from 'react';
import { Plus, Archive, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GoalCard } from '@/components/goals/GoalCard';
import { useGoals } from '@/hooks/useGoals';
import type { Goal, CreateGoalRequest, UpdateGoalRequest } from '@mypal/types';

const PRESET_COLORS = [
  '#3b82f6', '#22c55e', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
];

interface GoalFormData {
  title: string;
  description: string;
  targetDate: string;
  color: string;
}

interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateGoalRequest) => Promise<void>;
  goal?: (Goal & { progress: number }) | null;
}

function GoalModal({ open, onClose, onSave, goal }: GoalModalProps) {
  const [form, setForm] = useState<GoalFormData>({
    title: goal?.title ?? '',
    description: goal?.description ?? '',
    targetDate: goal?.targetDate ?? '',
    color: goal?.color ?? '#3b82f6',
  });
  const [saving, setSaving] = useState(false);

  // Sync form when goal changes
  useEffect(() => {
    setForm({
      title: goal?.title ?? '',
      description: goal?.description ?? '',
      targetDate: goal?.targetDate ?? '',
      color: goal?.color ?? '#3b82f6',
    });
  }, [goal, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description || undefined,
        targetDate: form.targetDate || undefined,
        color: form.color || undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{goal ? 'Edit Goal' : 'New Goal'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="goal-title">Goal title *</Label>
            <Input
              id="goal-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Get fit by summer"
              required
              autoFocus
            />
          </div>
          <div>
            <Label htmlFor="goal-desc">Description</Label>
            <Textarea
              id="goal-desc"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="What does success look like?"
              rows={3}
            />
          </div>
          <div>
            <Label htmlFor="goal-date">Target date</Label>
            <Input
              id="goal-date"
              type="date"
              value={form.targetDate}
              onChange={(e) => setForm((f) => ({ ...f, targetDate: e.target.value }))}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Color</Label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: form.color === c ? '#000' : 'transparent',
                  }}
                />
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !form.title.trim()}>
              {saving ? 'Saving...' : goal ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function GoalsPage() {
  const { goals: activeGoals, isLoading: loadingActive, createGoal, updateGoal, deleteGoal } = useGoals('active');
  const { goals: completedGoals } = useGoals('completed');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<(Goal & { progress: number }) | null>(null);

  const handleSave = async (data: CreateGoalRequest) => {
    if (editingGoal) {
      await updateGoal(editingGoal.id, data as UpdateGoalRequest);
    } else {
      await createGoal(data);
    }
    setEditingGoal(null);
  };

  const handleEdit = (goal: Goal & { progress: number }) => {
    setEditingGoal(goal);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this goal? Linked tasks will be unlinked.')) {
      await deleteGoal(id);
    }
  };

  const handleMarkComplete = async (id: string) => {
    await updateGoal(id, { status: 'completed' });
  };

  const handleArchive = async (id: string) => {
    await updateGoal(id, { status: 'archived' });
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Goals</h1>
          <p className="text-sm text-muted-foreground">
            {activeGoals.length} active goal{activeGoals.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingGoal(null);
            setModalOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          New Goal
        </Button>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {loadingActive ? (
            <div className="text-sm text-muted-foreground">Loading goals...</div>
          ) : activeGoals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-muted-foreground">No active goals yet.</p>
              <p className="text-sm text-muted-foreground mt-1">Create a goal to track your progress.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {activeGoals.map((goal) => (
                <div key={goal.id} className="relative group/goal">
                  <GoalCard goal={goal} onEdit={handleEdit} onDelete={handleDelete} />
                  <div className="absolute bottom-3 right-3 hidden group-hover/goal:flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 text-xs"
                      onClick={() => handleMarkComplete(goal.id)}
                    >
                      <CheckCircle className="h-3 w-3" />
                      Complete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 text-xs"
                      onClick={() => handleArchive(goal.id)}
                    >
                      <Archive className="h-3 w-3" />
                      Archive
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-4">
          {completedGoals.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No completed goals yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {completedGoals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <GoalModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={handleSave}
        goal={editingGoal}
      />
    </div>
  );
}
