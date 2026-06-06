'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { AssistantModal } from '@/components/assistant/AssistantModal';
import { useTimerStore } from '@/lib/timer-store';
import { mutate } from 'swr';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth/login');
    }
  }, [status, router]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setAssistantOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAssistantAction = (actionType: string, data: unknown) => {
    // Invalidate SWR caches after assistant actions
    if (['task_created', 'task_completed', 'task_updated'].includes(actionType)) {
      mutate((key: string[]) => Array.isArray(key) && key[0] === 'tasks', undefined, { revalidate: true });
    }
    if (actionType === 'habit_checked_in') {
      mutate('habits', undefined, { revalidate: true });
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (status === 'unauthenticated') return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          onOpenAssistant={() => setAssistantOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
      <AssistantModal
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onAction={handleAssistantAction}
      />
    </div>
  );
}
