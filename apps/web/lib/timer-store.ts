'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TimerState, SessionType } from '@mypal/types';

interface TimerStore extends TimerState {
  startTimer: (taskId: string, taskTitle: string, sessionType?: SessionType) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  tick: () => void;
  startBreak: (type: 'short_break' | 'long_break') => void;
  setDurations: (work: number, short: number, long: number) => void;
  incrementPomodoros: () => void;
}

const DEFAULT_WORK = 25;
const DEFAULT_SHORT = 5;
const DEFAULT_LONG = 15;

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      status: 'idle',
      taskId: null,
      taskTitle: null,
      remainingSeconds: DEFAULT_WORK * 60,
      pomodorosCompleted: 0,
      sessionType: 'work',
      workDuration: DEFAULT_WORK,
      shortBreakDuration: DEFAULT_SHORT,
      longBreakDuration: DEFAULT_LONG,
      startedAt: null,

      startTimer: (taskId, taskTitle, sessionType = 'work') => {
        const state = get();
        const duration =
          sessionType === 'work'
            ? state.workDuration
            : sessionType === 'short_break'
            ? state.shortBreakDuration
            : state.longBreakDuration;

        set({
          status: 'running',
          taskId,
          taskTitle,
          sessionType,
          remainingSeconds: duration * 60,
          startedAt: Date.now(),
        });
      },

      pauseTimer: () => set({ status: 'paused' }),

      resumeTimer: () => set({ status: 'running', startedAt: Date.now() }),

      stopTimer: () =>
        set({
          status: 'idle',
          taskId: null,
          taskTitle: null,
          remainingSeconds: get().workDuration * 60,
          startedAt: null,
        }),

      tick: () => {
        const { remainingSeconds, status } = get();
        if (status !== 'running') return;
        if (remainingSeconds <= 1) {
          set({ remainingSeconds: 0, status: 'idle' });
        } else {
          set({ remainingSeconds: remainingSeconds - 1 });
        }
      },

      startBreak: (type) => {
        const state = get();
        const duration =
          type === 'short_break' ? state.shortBreakDuration : state.longBreakDuration;
        set({
          status: 'running',
          sessionType: type,
          remainingSeconds: duration * 60,
          taskId: null,
          taskTitle: null,
          startedAt: Date.now(),
        });
      },

      setDurations: (work, short, long) =>
        set({ workDuration: work, shortBreakDuration: short, longBreakDuration: long }),

      incrementPomodoros: () =>
        set((state) => ({ pomodorosCompleted: state.pomodorosCompleted + 1 })),
    }),
    {
      name: 'mypal-timer',
      partialize: (state) => ({
        pomodorosCompleted: state.pomodorosCompleted,
        workDuration: state.workDuration,
        shortBreakDuration: state.shortBreakDuration,
        longBreakDuration: state.longBreakDuration,
      }),
    }
  )
);
