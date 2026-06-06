'use client';

import useSWR, { mutate } from 'swr';
import { tasksApi } from '@/lib/api';
import type { Task, CreateTaskRequest, UpdateTaskRequest, TasksListParams } from '@mypal/types';
import { useSession } from 'next-auth/react';

function useToken() {
  const { data: session } = useSession();
  return (session as any)?.token as string | undefined;
}

export function useTasks(params: TasksListParams = {}) {
  const token = useToken();
  const key = token ? ['tasks', JSON.stringify(params)] : null;

  const { data, error, isLoading, mutate: revalidate } = useSWR(
    key,
    () => tasksApi.list(params, token),
    { revalidateOnFocus: true }
  );

  const createTask = async (task: CreateTaskRequest) => {
    const newTask = await tasksApi.create(task, token);
    await revalidate();
    return newTask;
  };

  const updateTask = async (id: string, updates: UpdateTaskRequest) => {
    await tasksApi.update(id, updates, token);
    await revalidate();
  };

  const deleteTask = async (id: string) => {
    await tasksApi.delete(id, token);
    await revalidate();
  };

  const updateChecklist = async (id: string, checklist: Task['checklist']) => {
    await tasksApi.updateChecklist(id, checklist, token);
    await revalidate();
  };

  return {
    tasks: data ?? [],
    isLoading,
    error,
    createTask,
    updateTask,
    deleteTask,
    updateChecklist,
    revalidate,
  };
}

export function useTask(id: string) {
  const token = useToken();
  const key = token && id ? ['task', id] : null;
  return useSWR(key, () => tasksApi.get(id, token));
}
