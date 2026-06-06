'use client';

import { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import type { Task, CreateTaskRequest } from '@mypal/types';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateTaskRequest) => Promise<void>;
  task?: Task | null;
  defaultDeadline?: string;
  defaultUrgent?: boolean;
  defaultImportant?: boolean;
}

export function TaskModal({
  open,
  onClose,
  onSave,
  task,
  defaultDeadline,
  defaultUrgent,
  defaultImportant,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'todo' | 'in_progress' | 'done'>('todo');
  const [priority, setPriority] = useState<string>('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [checklist, setChecklist] = useState<{ text: string; completed: boolean }[]>([]);
  const [urgent, setUrgent] = useState(false);
  const [important, setImportant] = useState(false);
  const [newCheckItem, setNewCheckItem] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? '');
      setStatus(task.status);
      setPriority(task.priority ?? '');
      setDeadline(task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '');
      setNotes(task.notes ?? '');
      setChecklist(task.checklist);
      setUrgent(task.urgent);
      setImportant(task.important);
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('');
      setDeadline(defaultDeadline ?? '');
      setNotes('');
      setChecklist([]);
      setUrgent(defaultUrgent ?? false);
      setImportant(defaultImportant ?? false);
    }
  }, [task, open, defaultDeadline, defaultUrgent, defaultImportant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description || undefined,
        status,
        priority: (priority as any) || undefined,
        deadline: deadline ? `${deadline}T23:59:00Z` : undefined,
        notes: notes || undefined,
        checklist,
        urgent,
        important,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    setChecklist((prev) => [...prev, { text: newCheckItem.trim(), completed: false }]);
    setNewCheckItem('');
  };

  const removeCheckItem = (i: number) => {
    setChecklist((prev) => prev.filter((_, idx) => idx !== i));
  };

  const toggleCheckItem = (i: number) => {
    setChecklist((prev) =>
      prev.map((item, idx) => (idx === i ? { ...item, completed: !item.completed } : item))
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'New Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              required
              autoFocus
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="deadline">Deadline</Label>
            <Input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Checkbox
                id="urgent"
                checked={urgent}
                onCheckedChange={(v) => setUrgent(Boolean(v))}
              />
              <Label htmlFor="urgent" className="cursor-pointer">Urgent</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="important"
                checked={important}
                onCheckedChange={(v) => setImportant(Boolean(v))}
              />
              <Label htmlFor="important" className="cursor-pointer">Important</Label>
            </div>
          </div>

          <div>
            <Label>Checklist</Label>
            <div className="mt-1 space-y-1">
              {checklist.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => toggleCheckItem(i)}
                  />
                  <span className={cn('flex-1 text-sm', item.completed && 'line-through text-muted-foreground')}>
                    {item.text}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeCheckItem(i)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <Input
                  value={newCheckItem}
                  onChange={(e) => setNewCheckItem(e.target.value)}
                  placeholder="Add checklist item"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCheckItem();
                    }
                  }}
                />
                <Button type="button" variant="outline" size="icon" onClick={addCheckItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !title.trim()}>
              {saving ? 'Saving...' : task ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function cn(...args: (string | boolean | undefined | null)[]) {
  return args.filter(Boolean).join(' ');
}
