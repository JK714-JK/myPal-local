'use client';

import { useState, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, Views, View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useTasks } from '@/hooks/useTasks';
import type { Task, CreateTaskRequest } from '@mypal/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const locales = { 'en-US': enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: Task;
}

const STATUS_COLORS: Record<string, string> = {
  todo: '#3b82f6',
  in_progress: '#f59e0b',
  done: '#22c55e',
};

export default function CalendarPage() {
  const [view, setView] = useState<View>(Views.MONTH);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultDeadline, setDefaultDeadline] = useState<string | undefined>();

  const { tasks, isLoading, createTask, updateTask } = useTasks();

  const events = useMemo<CalendarEvent[]>(() => {
    return tasks
      .filter((t) => t.deadline)
      .map((t) => {
        const deadline = new Date(t.deadline!);
        return {
          id: t.id,
          title: t.title,
          start: deadline,
          end: deadline,
          resource: t,
        };
      });
  }, [tasks]);

  const handleSelectEvent = (event: CalendarEvent) => {
    setEditingTask(event.resource);
    setModalOpen(true);
  };

  const handleSelectSlot = ({ start }: { start: Date }) => {
    setEditingTask(null);
    setDefaultDeadline(start.toISOString().split('T')[0]);
    setModalOpen(true);
  };

  const handleSave = async (data: CreateTaskRequest) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await createTask(data);
    }
    setEditingTask(null);
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const color = STATUS_COLORS[event.resource.status] ?? '#6b7280';
    return {
      style: {
        backgroundColor: color,
        borderRadius: '4px',
        opacity: event.resource.status === 'done' ? 0.6 : 1,
        color: '#fff',
        border: 'none',
        fontSize: '0.75rem',
        padding: '1px 4px',
      },
    };
  };

  const navigate = (direction: 'prev' | 'next' | 'today') => {
    const d = new Date(currentDate);
    if (direction === 'today') {
      setCurrentDate(new Date());
      return;
    }
    if (view === Views.MONTH) {
      d.setMonth(d.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (view === Views.WEEK) {
      d.setDate(d.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      d.setDate(d.getDate() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(d);
  };

  const viewLabel = format(currentDate, view === Views.MONTH ? 'MMMM yyyy' : view === Views.WEEK ? "'Week of' MMM d, yyyy" : 'MMMM d, yyyy');

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-sm text-muted-foreground">Tasks with deadlines</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md border overflow-hidden">
            {(['month', 'week', 'day'] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium capitalize transition-colors',
                  view === v
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-muted-foreground'
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate('prev')}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => navigate('today')}>Today</Button>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate('next')}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium ml-1">{viewLabel}</span>
      </div>

      <div className="flex gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm inline-block" style={{ backgroundColor: STATUS_COLORS.todo }} />
          To Do
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm inline-block" style={{ backgroundColor: STATUS_COLORS.in_progress }} />
          In Progress
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm inline-block" style={{ backgroundColor: STATUS_COLORS.done }} />
          Done
        </span>
      </div>

      <div className="flex-1 min-h-0 rounded-lg border bg-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
            Loading...
          </div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            view={view}
            date={currentDate}
            onView={setView}
            onNavigate={setCurrentDate}
            onSelectEvent={handleSelectEvent}
            onSelectSlot={handleSelectSlot}
            selectable
            eventPropGetter={eventStyleGetter as any}
            toolbar={false}
            style={{ height: '100%', padding: '12px' }}
          />
        )}
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
          setDefaultDeadline(undefined);
        }}
        onSave={handleSave}
        task={editingTask}
        defaultDeadline={defaultDeadline}
      />
    </div>
  );
}
