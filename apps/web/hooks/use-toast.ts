'use client';

import { useState, useCallback } from 'react';

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
  duration?: number;
}

interface ToastState extends ToastOptions {
  id: string;
  open: boolean;
}

let toastCounter = 0;

// Simple global toast store using module-level state
const listeners: Array<(toasts: ToastState[]) => void> = [];
let toasts: ToastState[] = [];

function notifyListeners() {
  listeners.forEach((l) => l([...toasts]));
}

export function toast(options: ToastOptions) {
  const id = String(++toastCounter);
  const newToast: ToastState = { id, open: true, ...options };
  toasts = [...toasts, newToast];
  notifyListeners();

  const duration = options.duration ?? 4000;
  setTimeout(() => {
    toasts = toasts.map((t) => (t.id === id ? { ...t, open: false } : t));
    notifyListeners();
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
      notifyListeners();
    }, 300);
  }, duration);
}

export function useToast() {
  const [state, setState] = useState<ToastState[]>(toasts);

  // Register listener on first render
  useState(() => {
    listeners.push(setState);
    return () => {
      const idx = listeners.indexOf(setState);
      if (idx > -1) listeners.splice(idx, 1);
    };
  });

  const dismiss = useCallback((id: string) => {
    toasts = toasts.map((t) => (t.id === id ? { ...t, open: false } : t));
    notifyListeners();
  }, []);

  return { toasts: state, toast, dismiss };
}
