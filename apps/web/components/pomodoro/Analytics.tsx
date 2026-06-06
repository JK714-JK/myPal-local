'use client';

import useSWR from 'swr';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { timeLogsApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSession } from 'next-auth/react';

export function Analytics() {
  const { data: session } = useSession();
  const token = (session as any)?.token as string | undefined;

  const { data, isLoading } = useSWR(
    token ? 'analytics-week' : null,
    () => timeLogsApi.getAnalytics('week', token)
  );

  if (isLoading || !data) {
    return <div className="text-sm text-muted-foreground">Loading analytics...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pomodoros This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-bold">{data.totalPomodoros}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Focus Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-bold">
              {Math.round(data.totalMinutes / 60)}h
            </span>
            <span className="text-sm text-muted-foreground ml-1">
              {data.totalMinutes % 60}m
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-bold">{data.pomodoroStreak}</span>
            <span className="text-sm text-muted-foreground ml-1">days</span>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Pomodoros Per Day (Last 7 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.dailyBreakdown}>
              <XAxis
                dataKey="date"
                tickFormatter={(v) => new Date(v).toLocaleDateString('en-US', { weekday: 'short' })}
                tick={{ fontSize: 12 }}
              />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                labelFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                formatter={(v: number) => [`${v} pomodoros`, 'Count']}
              />
              <Bar dataKey="pomodoros" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {data.topTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top Tasks This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.topTasks.map((task) => (
                <div key={task.taskId} className="flex items-center justify-between text-sm">
                  <span className="truncate text-foreground">{task.title}</span>
                  <span className="text-muted-foreground ml-2 shrink-0">
                    {Math.round(task.minutes / 60)}h {task.minutes % 60}m
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
