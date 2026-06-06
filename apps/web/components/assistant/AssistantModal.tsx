'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AssistantInput } from './AssistantInput';
import { assistantApi } from '@/lib/api';
import { useTimerStore } from '@/lib/timer-store';
import type { ConversationMessage } from '@mypal/types';
import { useSession } from 'next-auth/react';

interface AssistantModalProps {
  open: boolean;
  onClose: () => void;
  onAction?: (actionType: string, data: unknown) => void;
}

export function AssistantModal({ open, onClose, onAction }: AssistantModalProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { status, taskTitle, remainingSeconds } = useTimerStore();
  const { data: session } = useSession();
  const token = (session as any)?.token as string | undefined;

  const handleSendMessage = useCallback(
    async (message: string) => {
      const userMsg: ConversationMessage = {
        role: 'user',
        content: message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const sessionHistory = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const timerState = {
          status,
          taskTitle,
          remainingSeconds,
        };

        const response = await assistantApi.sendMessage(
          { message, sessionHistory, timerState },
          token
        );

        const assistantMsg: ConversationMessage = {
          role: 'assistant',
          content: response.message,
          timestamp: new Date(),
          actionTaken: response.actionTaken,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        if (response.actionTaken && onAction) {
          onAction((response as any).actionType ?? response.actionTaken, response.data);
        }
      } catch (err) {
        const errMsg: ConversationMessage = {
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, status, taskTitle, remainingSeconds, token, onAction]
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="flex flex-col h-[600px] max-w-2xl p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <span>myPal Assistant</span>
            <kbd className="text-xs bg-muted px-2 py-0.5 rounded font-mono">⌘K</kbd>
          </DialogTitle>
        </DialogHeader>
        <div className="flex-1 min-h-0">
          <AssistantInput
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
