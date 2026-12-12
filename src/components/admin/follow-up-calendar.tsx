"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfToday,
  startOfWeek,
  subMonths,
} from "date-fns";
import { Bell, ChevronLeft, ChevronRight, Clock3 } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminJob } from "@/lib/admin/notion-jobs";

type FollowUpCalendarProps = {
  jobs: AdminJob[];
  onSelectJob: (job: AdminJob) => void;
};

type ScheduledJob = {
  job: AdminJob;
  date: Date;
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function scheduledJobs(jobs: AdminJob[]): ScheduledJob[] {
  return jobs.flatMap((job) => {
    if (!job.nextFollowUp) return [];
    const date = parseISO(job.nextFollowUp);
    return isValid(date) ? [{ job, date }] : [];
  });
}

function ReminderCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
      <p className="text-muted-foreground text-xs tracking-[0.16em] uppercase">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-semibold ${accent}`}>{value}</p>
    </div>
  );
}

function JobReminder({
  item,
  onSelectJob,
}: {
  item: ScheduledJob;
  onSelectJob: (job: AdminJob) => void;
}) {
  return (
    <button
      className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-neutral-300/40 hover:bg-white/[0.06]"
      onClick={() => onSelectJob(item.job)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {item.job.company || "Unknown company"}
          </p>
          <p className="text-muted-foreground mt-1 truncate text-xs">
            {item.job.position || "Untitled role"}
          </p>
        </div>
        <span className="text-muted-foreground shrink-0 text-xs">
          {format(item.date, "MMM d")}
        </span>
      </div>
      <p className="text-muted-foreground mt-2 text-xs">
        {item.job.status} · click to open details
      </p>
    </button>
  );
}

export function FollowUpCalendar({ jobs, onSelectJob }: FollowUpCalendarProps) {
  const today = startOfToday();
  const [month, setMonth] = useState(startOfMonth(today));
  const [selectedDay, setSelectedDay] = useState(today);

  const scheduled = useMemo(() => scheduledJobs(jobs), [jobs]);
  const overdue = scheduled.filter(
    (item) => isBefore(item.date, today) && !isSameDay(item.date, today),
  );
  const dueToday = scheduled.filter((item) => isSameDay(item.date, today));
  const upcoming = scheduled
    .filter((item) => item.date > today && !isSameDay(item.date, today))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });
  const selectedJobs = scheduled.filter((item) =>
    isSameDay(item.date, selectedDay),
  );

  return (
    <Card className="border-white/10 bg-white/[0.03]">
      <CardHeader className="border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="size-4 text-amber-300" />
              Follow-up calendar
            </CardTitle>
            <p className="text-muted-foreground mt-1 text-sm">
              Reminders are read from the Notion Next Follow-up field.
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Button
              aria-label="Previous month"
              variant="ghost"
              size="icon"
              onClick={() => setMonth((current) => subMonths(current, 1))}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <p className="min-w-28 text-center text-sm font-medium">
              {format(month, "MMMM yyyy")}
            </p>
            <Button
              aria-label="Next month"
              variant="ghost"
              size="icon"
              onClick={() => setMonth((current) => addMonths(current, 1))}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
        <div className="grid gap-3 pt-4 sm:grid-cols-3">
          <ReminderCard
            label="Overdue"
            value={overdue.length}
            accent="text-rose-300"
          />
          <ReminderCard
            label="Due today"
            value={dueToday.length}
            accent="text-amber-300"
          />
          <ReminderCard
            label="Upcoming"
            value={upcoming.length}
            accent="text-blue-300"
          />
        </div>
      </CardHeader>
      <CardContent className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <div>
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-muted-foreground py-2 text-center text-[11px] font-medium uppercase"
              >
                {day}
              </div>
            ))}
            {days.map((day) => {
              const dayJobs = scheduled.filter((item) =>
                isSameDay(item.date, day),
              );
              const selected = isSameDay(day, selectedDay);
              const todayCell = isSameDay(day, today);
              return (
                <button
                  key={day.toISOString()}
                  className={`min-h-16 rounded-lg border p-2 text-left transition sm:min-h-20 ${
                    selected
                      ? "border-neutral-300/70 bg-neutral-300/10"
                      : "border-white/5 bg-black/10 hover:border-white/20 hover:bg-white/[0.04]"
                  } ${!isSameMonth(day, month) ? "opacity-40" : ""}`}
                  onClick={() => setSelectedDay(day)}
                >
                  <span
                    className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${
                      todayCell ? "bg-neutral-300 font-semibold text-black" : ""
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  {dayJobs.length > 0 && (
                    <span className="mt-2 flex flex-wrap gap-1">
                      {dayJobs.slice(0, 3).map((item) => (
                        <span
                          key={item.job.id}
                          className={`size-1.5 rounded-full ${
                            isBefore(item.date, today) &&
                            !isSameDay(item.date, today)
                              ? "bg-rose-300"
                              : "bg-amber-300"
                          }`}
                        />
                      ))}
                      {dayJobs.length > 3 && (
                        <span className="text-muted-foreground text-[10px]">
                          +{dayJobs.length - 3}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Clock3 className="size-4 text-neutral-200" />
              <h3 className="text-sm font-medium">
                {isSameDay(selectedDay, today)
                  ? "Today"
                  : format(selectedDay, "EEEE, MMMM d")}
              </h3>
            </div>
            {selectedJobs.length > 0 ? (
              <div className="space-y-2">
                {selectedJobs.map((item) => (
                  <JobReminder
                    key={item.job.id}
                    item={item}
                    onSelectJob={onSelectJob}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground rounded-lg border border-dashed border-white/10 p-4 text-sm">
                No follow-ups scheduled for this day.
              </p>
            )}
          </div>
          {upcoming.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-medium">Next reminders</h3>
              <div className="max-h-56 space-y-2 overflow-y-auto">
                {upcoming.slice(0, 5).map((item) => (
                  <JobReminder
                    key={`upcoming-${item.job.id}`}
                    item={item}
                    onSelectJob={onSelectJob}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
