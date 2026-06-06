'use client';

import { useState, useCallback } from 'react';
import { Settings } from 'lucide-react';
import { Timer } from '@/components/pomodoro/Timer';
import { TimerControls } from '@/components/pomodoro/TimerControls';
import { Analytics } from '@/components/pomodoro/Analytics';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTimerStore } from '@/lib/timer-store';
import { timeLogsApi } from '@/lib/api';
import { useTasks } from '@/hooks/useTasks';
import { useSession } from 'next-auth/react';
import { toast } from '@/hooks/use-toast';

export default function PomodoroPage() {
  const { data: session } = useSession();
  const token = (session as any)?.token as string | undefined;

  const {
    status,
    taskId,
    taskTitle,
    sessionType,
    workDuration,
    shortBreakDuration,
    longBreakDuration,
    pomodorosCompleted,
    startTimer,
    stopTimer,
    startBreak,
    incrementPomodoros,
    setDurations,
  } = useTimerStore();

  const { tasks } = useTasks({ status: 'todo' });
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftWork, setDraftWork] = useState(workDuration);
  const [draftShort, setDraftShort] = useState(shortBreakDuration);
  const [draftLong, setDraftLong] = useState(longBreakDuration);

  const handleStart = () => {
    const tid = selectedTaskId;
    if (!tid) {
      toast({ title: 'Select a task', description: 'Please select a task to focus on.', variant: 'destructive' });
      return;
    }
    const task = tasks.find((t) => t.id === tid);
    startTimer(tid, task?.title ?? 'Unnamed task', 'work');
  };

  const handleComplete = useCallback(async () => {
    if (sessionType === 'work' && taskId && token) {
      // Log the completed pomodoro
      const endedAt = new Date();
      const startedAt = new Date(endedAt.getTime() - workDuration * 60 * 1000);
      try {
        await timeLogsApi.create(
          {
            taskId,
            startedAt: startedAt.toISOString(),
            endedAt: endedAt.toISOString(),
            durationMinutes: workDuration,
            type: 'pomodoro',
          },
          token
        );
      } catch {
        // Non-critical
      }
      incrementPomodoros();
      toast({
        title: 'Pomodoro complete!',
        description: `Great work on "${taskTitle}". Take a break!`,
      });
    }
  }, [sessionType, taskId, token, workDuration, taskTitle, incrementPomodoros]);

  const handleSaveSettings = () => {
    setDurations(draftWork, draftShort, draftLong);
    setSettingsOpen(false);
  };

  const activeTasks = tasks.filter((t) => t.status !== 'done');

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pomodoro Timer</h1>
          <p className="text-sm text-muted-foreground">
            {pomodorosCompleted} pomodoro{pomodorosCompleted !== 1 ? 's' : ''} completed today
          </p>
        </div>
        <Button variant="outline" size="icon" onClick={() => setSettingsOpen(true)}>
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      <Tabs defaultValue="timer">
        <TabsList className="w-full">
          <TabsTrigger value="timer" className="flex-1">Timer</TabsTrigger>
          <TabsTrigger value="analytics" className="flex-1">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="timer" className="mt-4 space-y-6">
          <Timer onComplete={handleComplete} />

          {status === 'idle' && (
            <div>
              <Label>Task to focus on</Label>
              <Select value={selectedTaskId} onValueChange={setSelectedTaskId}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select a task..." />
                </SelectTrigger>
                <SelectContent>
                  {activeTasks.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.title}
                    </SelectItem>
                  ))}
                  {activeTasks.length === 0 && (
                    <SelectItem value="__none__" disabled>
                      No active tasks
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {status !== 'idle' && taskTitle && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Focusing on</p>
              <p className="font-medium truncate">{taskTitle}</p>
            </div>
          )}

          <TimerControls onStart={handleStart} />

          {/* Duration labels */}
          <div className="flex justify-center gap-6 text-xs text-muted-foreground">
            <span>Work: {workDuration}m</span>
            <span>Short break: {shortBreakDuration}m</span>
            <span>Long break: {longBreakDuration}m</span>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="mt-4">
          <Analytics />
        </TabsContent>
      </Tabs>

      {/* Settings dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Timer Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Work duration (minutes)</Label>
              <Input
                type="number"
                min={1}
                max={60}
                value={draftWork}
                onChange={(e) => setDraftWork(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Short break (minutes)</Label>
              <Input
                type="number"
                min={1}
                max={30}
                value={draftShort}
                onChange={(e) => setDraftShort(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Long break (minutes)</Label>
              <Input
                type="number"
                min={1}
                max={60}
                value={draftLong}
                onChange={(e) => setDraftLong(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingsOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveSettings}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
