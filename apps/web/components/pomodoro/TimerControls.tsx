'use client';

import { Play, Pause, Square, Coffee, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTimerStore } from '@/lib/timer-store';

interface TimerControlsProps {
  onStart?: () => void;
}

export function TimerControls({ onStart }: TimerControlsProps) {
  const { status, pauseTimer, resumeTimer, stopTimer, startBreak, pomodorosCompleted } =
    useTimerStore();

  return (
    <div className="flex items-center gap-3 justify-center">
      {status === 'idle' && (
        <Button onClick={onStart} className="gap-2">
          <Play className="h-4 w-4" />
          Start Pomodoro
        </Button>
      )}

      {status === 'running' && (
        <>
          <Button variant="outline" onClick={pauseTimer} className="gap-2">
            <Pause className="h-4 w-4" />
            Pause
          </Button>
          <Button variant="outline" onClick={stopTimer} className="gap-2">
            <Square className="h-4 w-4" />
            Stop
          </Button>
        </>
      )}

      {status === 'paused' && (
        <>
          <Button onClick={resumeTimer} className="gap-2">
            <Play className="h-4 w-4" />
            Resume
          </Button>
          <Button variant="outline" onClick={stopTimer} className="gap-2">
            <Square className="h-4 w-4" />
            Stop
          </Button>
        </>
      )}

      {(status === 'idle') && pomodorosCompleted > 0 && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => startBreak('short_break')}
            className="gap-2"
          >
            <Coffee className="h-3.5 w-3.5" />
            Short Break
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => startBreak('long_break')}
            className="gap-2"
          >
            <Clock className="h-3.5 w-3.5" />
            Long Break
          </Button>
        </div>
      )}
    </div>
  );
}
