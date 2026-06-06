'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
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
import { HabitList } from '@/components/habits/HabitList';
import { HabitHeatmap } from '@/components/habits/HabitHeatmap';
import { useHabits } from '@/hooks/useHabits';
import type { HabitWithStats, CreateHabitRequest, UpdateHabitRequest } from '@mypal/types';

const PRESET_COLORS = [
  '#22c55e', '#3b82f6', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
];

const PRESET_ICONS = ['', '🏃', '💧', '📚', '🧘', '💪', '🍎', '😴', '✍️', '🎯'];

interface HabitFormData {
  name: string;
  description: string;
  color: string;
  icon: string;
}

interface HabitModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateHabitRequest) => Promise<void>;
  habit?: HabitWithStats | null;
}

function HabitModal({ open, onClose, onSave, habit }: HabitModalProps) {
  const [form, setForm] = useState<HabitFormData>({
    name: habit?.name ?? '',
    description: habit?.description ?? '',
    color: habit?.color ?? '#22c55e',
    icon: habit?.icon ?? '',
  });
  const [saving, setSaving] = useState(false);

  // Reset form when habit or open changes
  useEffect(() => {
    setForm({
      name: habit?.name ?? '',
      description: habit?.description ?? '',
      color: habit?.color ?? '#22c55e',
      icon: habit?.icon ?? '',
    });
  }, [habit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        name: form.name.trim(),
        description: form.description || undefined,
        color: form.color || undefined,
        icon: form.icon || undefined,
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
          <DialogTitle>{habit ? 'Edit Habit' : 'New Habit'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="habit-name">Habit name *</Label>
            <Input
              id="habit-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Morning run"
              required
              autoFocus
            />
          </div>
          <div>
            <Label htmlFor="habit-desc">Description</Label>
            <Textarea
              id="habit-desc"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional description"
              rows={2}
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
          <div>
            <Label>Icon (emoji)</Label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PRESET_ICONS.map((icon, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, icon }))}
                  className={`h-8 w-8 rounded border text-base flex items-center justify-center transition-colors ${
                    form.icon === icon ? 'border-primary bg-primary/10' : 'border-border'
                  }`}
                >
                  {icon || <span className="text-xs text-muted-foreground">none</span>}
                </button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !form.name.trim()}>
              {saving ? 'Saving...' : habit ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function HabitsPage() {
  const { habits, isLoading, createHabit, updateHabit, deleteHabit, checkin, uncheckin, reorder, dailySummary } =
    useHabits();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitWithStats | null>(null);
  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);

  const handleSave = async (data: CreateHabitRequest) => {
    if (editingHabit) {
      await updateHabit(editingHabit.id, data as UpdateHabitRequest);
    } else {
      await createHabit(data);
    }
    setEditingHabit(null);
  };

  const handleEdit = (habit: HabitWithStats) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this habit and all its history?')) {
      await deleteHabit(id);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Habits</h1>
          <p className="text-sm text-muted-foreground">
            {dailySummary.completed}/{dailySummary.total} completed today
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingHabit(null);
            setModalOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          New Habit
        </Button>
      </div>

      {/* Daily progress bar */}
      {dailySummary.total > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Today&apos;s progress</span>
            <span>{Math.round((dailySummary.completed / dailySummary.total) * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${(dailySummary.completed / dailySummary.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading habits...</div>
      ) : (
        <HabitList
          habits={habits}
          onCheckin={checkin}
          onUncheckin={uncheckin}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onReorder={reorder}
        />
      )}

      {/* Heatmap for expanded habit */}
      {expandedHabit && (() => {
        const habit = habits.find((h) => h.id === expandedHabit);
        if (!habit) return null;
        return (
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-3">{habit.name} — Activity</h3>
            <HabitHeatmap habit={habit} />
          </div>
        );
      })()}

      <HabitModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSave}
        habit={editingHabit}
      />
    </div>
  );
}
