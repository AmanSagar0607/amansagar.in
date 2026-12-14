"use client";

import { useId, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { endOfMonth, format, parseISO, startOfMonth, subMonths } from "date-fns";
import type { DateRange } from "react-day-picker";
import { CalendarDays } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { DashboardMetrics } from "@/lib/admin/dashboard";

type PublicationMonth = {
  month: string;
  label: string;
  posts: number;
  activities: number;
};

const panel = "min-w-0 rounded-xl border border-white/[0.08] bg-[#101011]";
const count = (value: number) => value.toLocaleString("en-US");
const publishingChart = {
  posts: { label: "Blog posts", color: "#a1a1aa" },
  activities: { label: "Public journey", color: "#e4e4e7" },
} satisfies ChartConfig;

export function DashboardPublishingChart({
  metrics,
}: {
  metrics: DashboardMetrics;
}) {
  const hasPosts = !!metrics.monthlyPublications;
  const allMonths: PublicationMonth[] =
    metrics.monthlyPublications ??
    metrics.monthlyActivity.map((month) => ({
      ...month,
      posts: 0,
      activities: month.count,
    }));
  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const lastMonth = allMonths.at(-1)?.month;
    const firstMonth = allMonths.at(-6)?.month ?? allMonths.at(0)?.month;
    return {
      from: firstMonth ? startOfMonth(parseISO(`${firstMonth}-01`)) : undefined,
      to: lastMonth ? endOfMonth(parseISO(`${lastMonth}-01`)) : undefined,
    };
  });
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const patternId = useId();
  const months = useMemo(
    () =>
      allMonths.filter((month) => {
        const date = parseISO(`${month.month}-01`);
        return (
          (!dateRange.from || endOfMonth(date) >= startOfMonth(dateRange.from)) &&
          (!dateRange.to || startOfMonth(date) <= endOfMonth(dateRange.to))
        );
      }),
    [allMonths, dateRange],
  );
  const selected = months.find((month) => month.month === selectedMonth);
  const postTotal = months.reduce((total, month) => total + month.posts, 0);
  const activityTotal = months.reduce(
    (total, month) => total + month.activities,
    0,
  );
  const maximum = Math.max(
    4,
    Math.ceil(
      Math.max(
        0,
        ...months.flatMap((month) => [month.posts, month.activities]),
      ) / 4,
    ) * 4,
  );
  const dateLabel = dateRange.from
    ? `${format(dateRange.from, "MMM d, yyyy")} – ${dateRange.to ? format(dateRange.to, "MMM d, yyyy") : "Choose end date"}`
    : "Choose date range";
  const setPreset = (monthsBack: number) => {
    const lastMonth = allMonths.at(-1)?.month;
    if (!lastMonth) return;
    const end = parseISO(`${lastMonth}-01`);
    setDateRange({
      from: startOfMonth(subMonths(end, monthsBack - 1)),
      to: endOfMonth(end),
    });
    setSelectedMonth(null);
  };
  const isEmpty = postTotal + activityTotal === 0;

  return (
    <section
      className={`${panel} flex flex-col p-5 sm:p-6`}
      aria-labelledby="publishing-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="publishing-heading"
            className="text-base font-medium tracking-tight text-zinc-100"
          >
            Publishing activity
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-400">
            Posts and published journey entries by publication month.
          </p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              aria-label={`Choose publication date range. Current range: ${dateLabel}`}
              className="h-auto min-h-9 max-w-full justify-start gap-2 border-white/[0.08] bg-transparent px-2.5 py-2 text-left text-[11px] font-normal text-zinc-300 hover:bg-white/[0.04]"
            >
              <CalendarDays className="size-3.5 shrink-0 text-zinc-400" aria-hidden />
              <span className="truncate">{dateLabel}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto max-w-[calc(100vw-2rem)] p-0">
            <div className="border-b border-border p-3">
              <p className="mb-2 text-[11px] font-medium text-muted-foreground">
                Quick ranges
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[3, 6, 12].map((monthsBack) => (
                  <Button
                    key={monthsBack}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-[11px]"
                    onClick={() => setPreset(monthsBack)}
                  >
                    Last {monthsBack} months
                  </Button>
                ))}
              </div>
            </div>
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={(range) => {
                setDateRange(range ?? { from: undefined, to: undefined });
                setSelectedMonth(null);
              }}
              defaultMonth={dateRange.from}
              disabled={
                allMonths.length
                  ? {
                      after: endOfMonth(
                        parseISO(`${allMonths.at(-1)!.month}-01`),
                      ),
                    }
                  : undefined
              }
              numberOfMonths={1}
              className="rounded-lg border-0 bg-transparent"
            />
            <div className="border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
              Monthly totals include every month touched by this date range.
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
        {hasPosts && (
          <div className="flex items-baseline gap-2.5">
            <span className="size-2 rounded-sm bg-zinc-400" aria-hidden />
            <span className="text-2xl font-semibold tracking-tight text-zinc-100 tabular-nums">
              {count(postTotal)}
            </span>
            <span className="text-xs text-zinc-400">blog posts</span>
          </div>
        )}
        <div className="flex items-baseline gap-2.5">
          <span className="size-2 rounded-sm bg-zinc-200" aria-hidden />
          <span className="text-2xl font-semibold tracking-tight text-zinc-100 tabular-nums">
            {count(activityTotal)}
          </span>
          <span className="text-xs text-zinc-400">public journey</span>
        </div>
      </div>
      {months.length > 0 && (
        <ChartContainer config={publishingChart} className="mt-6 h-52 w-full sm:h-60">
          <AreaChart
            data={months}
            accessibilityLayer
            aria-label={`Publications from ${dateLabel}`}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
            onClick={({ activeLabel }) => {
              if (typeof activeLabel === "string") {
                setSelectedMonth((current) => current === activeLabel ? null : activeLabel);
              }
            }}
          >
            <defs>
              <pattern id={patternId} width="5" height="5" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r=".7" fill="var(--color-activities)" opacity=".28" />
              </pattern>
            </defs>
            <CartesianGrid vertical={false} stroke="#29292c" strokeDasharray="3 5" />
            <XAxis
              dataKey="month"
              tickFormatter={(month: string) => format(parseISO(`${month}-01`), "MMM")}
              tickLine={false}
              axisLine={false}
              minTickGap={14}
              tickMargin={12}
            />
            <YAxis width={30} domain={[0, maximum]} tickCount={5} allowDecimals={false} tickLine={false} axisLine={false} />
            <ChartTooltip
              labelFormatter={(month) => months.find((entry) => entry.month === month)?.label ?? month}
              contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, color: "#fafafa" }}
              cursor={{ stroke: "#71717a", strokeDasharray: "3 4" }}
            />
            <Area type="monotone" dataKey="activities" name={publishingChart.activities.label} stroke="var(--color-activities)" strokeWidth={2} fill={`url(#${patternId})`} isAnimationActive={false} />
            {hasPosts && (
              <Area type="monotone" dataKey="posts" name={publishingChart.posts.label} stroke="var(--color-posts)" strokeWidth={2} strokeDasharray="5 4" fill="none" isAnimationActive={false} />
            )}
          </AreaChart>
        </ChartContainer>
      )}
      {selected && (
        <div
          className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-white/[0.025] px-4 py-3"
          aria-live="polite"
        >
          <p className="text-xs font-medium text-zinc-200">{selected.label}</p>
          <div className="flex gap-5 text-xs text-zinc-400">
            {hasPosts && (
              <span>
                <strong className="font-semibold text-zinc-100 tabular-nums">
                  {count(selected.posts)}
                </strong>{" "}
                posts
              </span>
            )}
            <span>
              <strong className="font-semibold text-neutral-200 tabular-nums">
                {count(selected.activities)}
              </strong>{" "}
              journey entries
            </span>
          </div>
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
        <p className="max-w-sm text-[11px] leading-5 text-zinc-400">
          {isEmpty
            ? "No public content in this period. Your next publication will appear here."
            : "Posts and journey entries are counted independently. Drafts, private and sample content are excluded."}
        </p>
        <details className="group text-[11px] text-zinc-400">
          <summary className="cursor-pointer rounded-sm underline-offset-4 hover:text-zinc-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-300">
            View monthly data
          </summary>
          <div className="mt-3">
            <table className="w-full text-left text-xs">
              <caption className="sr-only">
                Monthly public content counts
              </caption>
              <thead>
                <tr>
                  <th className="pr-4 pb-2 font-medium">Month</th>
                  {hasPosts && <th className="pr-4 pb-2 font-medium">Posts</th>}
                  <th className="pb-2 font-medium">Journey</th>
                </tr>
              </thead>
              <tbody>
                {months.map((month) => (
                  <tr key={month.month}>
                    <th className="py-1 pr-4 font-normal">{month.label}</th>
                    {hasPosts && (
                      <td className="pr-4 tabular-nums">{month.posts}</td>
                    )}
                    <td className="tabular-nums">{month.activities}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}
