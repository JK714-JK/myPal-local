'use client';

import { Bot, LogOut, Timer } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useTimerStore } from '@/lib/timer-store';
import { formatTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onOpenAssistant: () => void;
  title?: string;
}

export function Header({ onOpenAssistant, title }: HeaderProps) {
  const { data: session } = useSession();
  const { status, remainingSeconds, taskTitle, sessionType } = useTimerStore();

  const isTimerRunning = status === 'running' || status === 'paused';

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <h1 className="text-lg font-semibold">{title ?? 'myPal'}</h1>

      <div className="flex items-center gap-3">
        {isTimerRunning && (
          <div
            className={cn(
              'flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-mono',
              status === 'running'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-muted-foreground bg-muted text-muted-foreground'
            )}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>{formatTime(remainingSeconds)}</span>
            {taskTitle && (
              <span className="max-w-[120px] truncate text-xs text-muted-foreground">
                {taskTitle}
              </span>
            )}
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={onOpenAssistant}
          className="gap-2"
        >
          <Bot className="h-4 w-4" />
          Assistant
          <kbd className="hidden rounded bg-muted px-1.5 py-0.5 text-xs font-mono sm:inline-block">
            ⌘K
          </kbd>
        </Button>

        {session && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut({ callbackUrl: '/auth/login' })}
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>
    </header>
  );
}
