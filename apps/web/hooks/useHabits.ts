'use client';

import useSWR from 'swr';
import { habitsApi } from '@/lib/api';
import type { CreateHabitRequest, UpdateHabitRequest } from '@mypal/types';
import { useSession } from 'next-auth/react';

function useToken() {
  const { data: session } = useSession();
  return (session as any)?.token as string | undefined;
}

export function useHabits() {
  const token = useToken();
  const key = token ? 'habits' : null;

  const { data, error, isLoading, mutate: revalidate } = useSWR(
    key,
    () => habitsApi.list(token),
    { revalidateOnFocus: true }
  );

  const createHabit = async (habit: CreateHabitRequest) => {
    const newHabit = await habitsApi.create(habit, token);
    await revalidate();
    return newHabit;
  };

  const updateHabit = async (id: string, updates: UpdateHabitRequest) => {
    await habitsApi.update(id, updates, token);
    await revalidate();
  };

  const deleteHabit = async (id: string) => {
    await habitsApi.delete(id, token);
    await revalidate();
  };

  const checkin = async (habitId: string, date?: string) => {
    await habitsApi.checkin(habitId, date, token);
    await revalidate();
  };

  const uncheckin = async (habitId: string, date: string) => {
    await habitsApi.uncheckin(habitId, date, token);
    await revalidate();
  };

  const reorder = async (orderedIds: string[]) => {
    await habitsApi.reorder(orderedIds, token);
    await revalidate();
  };

  const today = new Date().toISOString().split('T')[0];
  const habits = data ?? [];
  const totalToday = habits.length;
  const completedToday = habits.filter((h) => h.checkedToday).length;

  return {
    habits,
    isLoading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    checkin,
    uncheckin,
    reorder,
    revalidate,
    dailySummary: { completed: completedToday, total: totalToday },
  };
}

export function useHabitCheckins(habitId: string, from?: string, to?: string) {
  const token = useToken();
  const key = token && habitId ? ['habit-checkins', habitId, from, to] : null;
  return useSWR(key, () => habitsApi.getCheckins(habitId, { from, to }, token));
}
