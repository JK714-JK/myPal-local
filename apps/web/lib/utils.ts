import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | undefined | null): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function isOverdue(deadline: Date | string | undefined | null): boolean {
  if (!deadline) return false;
  return new Date(deadline) < new Date();
}

export function isDueSoon(deadline: Date | string | undefined | null, days = 7): boolean {
  if (!deadline) return false;
  const d = new Date(deadline);
  const now = new Date();
  return d > now && d <= new Date(now.getTime() + days * 86400000);
}
