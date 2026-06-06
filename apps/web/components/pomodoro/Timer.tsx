'use client';

import { useEffect, useRef } from 'react';
import { useTimerStore } from '@/lib/timer-store';
import { formatTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface TimerProps {
  onComplete?: () => void;
}

export function Timer({ onComplete }: TimerProps) {
  const { status, remainingSeconds, sessionType, workDuration, shortBreakDuration, longBreakDuration, tick } =
    useTimerStore();

  const prevStatusRef = useRef(status);

  useEffect(() => {
    if (status !== 'running') return;
    const interval = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [status, tick]);

  // Detect completion
  useEffect(() => {
    if (remainingSeconds === 0 && prevStatusRef.current === 'running') {
      onComplete?.();
    }
    prevStatusRef.current = status;
  }, [remainingSeconds, status, onComplete]);

  // Update tab title
  useEffect(() => {
    if (status === 'running') {
      document.title = `[${formatTime(remainingSeconds)}] myPal`;
    } else {
      document.title = 'myPal';
    }
    return () => {
      document.title = 'myPal';
    };
  }, [status, remainingSeconds]);

  const totalSeconds =
    sessionType === 'work'
      ? workDuration * 60
      : sessionType === 'short_break'
      ? shortBreakDuration * 60
      : longBreakDuration * 60;

  const progress = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const sessionColors = {
    work: '#3b82f6',
    short_break: '#22c55e',
    long_break: '#8b5cf6',
  };

  const color = sessionColors[sessionType] ?? '#3b82f6';

  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        <svg width="220" height="220" viewBox="0 0 220 220">
          <circle
            cx="110"
            cy="110"
            r="90"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
          />
          <circle
            cx="110"
            cy="110"
            r="90"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 110 110)"
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-mono font-bold">{formatTime(remainingSeconds)}</span>
          <span
            className={cn(
              'mt-1 text-xs uppercase tracking-wide font-medium',
              status === 'paused' && 'text-muted-foreground'
            )}
            style={{ color: status === 'paused' ? undefined : color }}
          >
            {status === 'idle'
              ? sessionType === 'work'
                ? 'Ready'
                : 'Break'
              : status === 'paused'
              ? 'Paused'
              : sessionType === 'work'
              ? 'Focus'
              : 'Break'}
          </span>
        </div>
      </div>
    </div>
  );
}
