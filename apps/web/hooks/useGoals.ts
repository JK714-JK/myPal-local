'use client';

import useSWR from 'swr';
import { goalsApi } from '@/lib/api';
import type { CreateGoalRequest, UpdateGoalRequest, CreateMilestoneRequest, UpdateMilestoneRequest } from '@mypal/types';
import { useSession } from 'next-auth/react';

function useToken() {
  const { data: session } = useSession();
  return (session as any)?.token as string | undefined;
}

export function useGoals(status?: string) {
  const token = useToken();
  const key = token ? ['goals', status ?? 'active'] : null;

  const { data, error, isLoading, mutate: revalidate } = useSWR(
    key,
    () => goalsApi.list(status ? { status } : {}, token),
    { revalidateOnFocus: true }
  );

  const createGoal = async (goal: CreateGoalRequest) => {
    const newGoal = await goalsApi.create(goal, token);
    await revalidate();
    return newGoal;
  };

  const updateGoal = async (id: string, updates: UpdateGoalRequest) => {
    await goalsApi.update(id, updates, token);
    await revalidate();
  };

  const deleteGoal = async (id: string) => {
    await goalsApi.delete(id, token);
    await revalidate();
  };

  return {
    goals: data ?? [],
    isLoading,
    error,
    createGoal,
    updateGoal,
    deleteGoal,
    revalidate,
  };
}

export function useGoal(id: string) {
  const token = useToken();
  const key = token && id ? ['goal', id] : null;

  const { data, error, isLoading, mutate: revalidate } = useSWR(
    key,
    () => goalsApi.get(id, token),
    { revalidateOnFocus: true }
  );

  const createMilestone = async (data: CreateMilestoneRequest) => {
    await goalsApi.createMilestone(id, data, token);
    await revalidate();
  };

  const updateMilestone = async (milestoneId: string, updates: UpdateMilestoneRequest) => {
    await goalsApi.updateMilestone(id, milestoneId, updates, token);
    await revalidate();
  };

  const deleteMilestone = async (milestoneId: string) => {
    await goalsApi.deleteMilestone(id, milestoneId, token);
    await revalidate();
  };

  return {
    goal: data,
    isLoading,
    error,
    createMilestone,
    updateMilestone,
    deleteMilestone,
    revalidate,
  };
}
