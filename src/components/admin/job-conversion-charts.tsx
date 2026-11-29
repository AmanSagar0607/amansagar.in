"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminJob } from "@/lib/admin/notion-jobs";

const panel = "border-white/10 bg-white/[0.03]";
const appliedStatuses = new Set([
  "Applied",
  "HR Contacted",
  "Recruiter Response",
  "Interview Scheduled",
  "Technical Round",
  "Final Round",
  "Offer Received",
  "Rejected",
  "Withdrawn",
]);
const responseStatuses = new Set([
  "HR Contacted",
  "Recruiter Response",
  "Interview Scheduled",
  "Technical Round",
  "Final Round",
  "Offer Received",
]);
const interviewStatuses = new Set([
  "Interview Scheduled",
  "Technical Round",
  "Final Round",
  "Offer Received",
]);

function rate(value: number, total: number) {
  return total ? Math.round((value / total) * 100) : 0;
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("en-IN", { month: "short" }).format(
    new Date(`${value}-01T00:00:00Z`),
  );
}

function FunnelBar({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percentage = rate(value, total);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-zinc-300">{label}</span>
        <span className="text-zinc-400 tabular-nums">
          {value} <span className="text-zinc-600">/</span> {total} ·{" "}
          {percentage}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.max(value ? 3 : 0, percentage)}%` }}
        />
      </div>
    </div>
  );
}

export function JobConversionCharts({ jobs }: { jobs: AdminJob[] }) {
  const metrics = useMemo(() => {
    const applied = jobs.filter((job) =>
      appliedStatuses.has(job.status),
    ).length;
    const responded = jobs.filter((job) =>
      responseStatuses.has(job.status),
    ).length;
    const interviewed = jobs.filter((job) =>
      interviewStatuses.has(job.status),
    ).length;
    const offers = jobs.filter((job) => job.status === "Offer Received").length;
    const monthly = new Map<
      string,
      { applications: number; interviews: number }
    >();
    jobs.forEach((job) => {
      const date = job.appliedDate && Date.parse(job.appliedDate);
      if (!date || Number.isNaN(date)) return;
      const month = new Date(date).toISOString().slice(0, 7);
      const current = monthly.get(month) || { applications: 0, interviews: 0 };
      current.applications += 1;
      if (interviewStatuses.has(job.status)) current.interviews += 1;
      monthly.set(month, current);
    });
    const months = [...monthly.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, values]) => ({ month, ...values }));
    return { applied, responded, interviewed, offers, months };
  }, [jobs]);
  const maximum = Math.max(
    1,
    ...metrics.months.flatMap((month) => [
      month.applications,
      month.interviews,
    ]),
  );
  const conversionCards = [
    [
      "Applied → response",
      rate(metrics.responded, metrics.applied),
      "text-blue-300",
    ],
    [
      "Response → interview",
      rate(metrics.interviewed, metrics.responded),
      "text-violet-300",
    ],
    [
      "Interview → offer",
      rate(metrics.offers, metrics.interviewed),
      "text-emerald-300",
    ],
    [
      "Applied → interview",
      rate(metrics.interviewed, metrics.applied),
      "text-fuchsia-300",
    ],
    [
      "Applied → offer",
      rate(metrics.offers, metrics.applied),
      "text-amber-300",
    ],
  ] as const;

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className={panel}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Application conversion funnel
          </CardTitle>
          <p className="text-muted-foreground text-xs">
            Rates use applications that have reached Applied or a later stage.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <FunnelBar
            label="Applications submitted"
            value={metrics.applied}
            total={metrics.applied}
            color="bg-blue-400"
          />
          <FunnelBar
            label="Recruiter / HR response"
            value={metrics.responded}
            total={metrics.applied}
            color="bg-cyan-400"
          />
          <FunnelBar
            label="Interview stage"
            value={metrics.interviewed}
            total={metrics.applied}
            color="bg-violet-400"
          />
          <FunnelBar
            label="Offer received"
            value={metrics.offers}
            total={metrics.applied}
            color="bg-emerald-400"
          />
          {metrics.applied === 0 && (
            <p className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs text-zinc-400">
              No submitted applications are available yet. Add an Applied date
              and status in Notion to populate conversion rates.
            </p>
          )}
        </CardContent>
      </Card>
      <Card className={panel}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Conversion rates</CardTitle>
          <p className="text-muted-foreground text-xs">
            Current pipeline performance from the private job records.
          </p>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {conversionCards.map(([label, value, color]) => (
            <div
              key={label}
              className="rounded-lg border border-white/[0.08] bg-white/[0.025] p-4"
            >
              <p className="text-muted-foreground text-xs">{label}</p>
              <p
                className={`mt-2 text-3xl font-semibold tabular-nums ${color}`}
              >
                {value}%
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className={`${panel} xl:col-span-2`}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Monthly application trend</CardTitle>
          <p className="text-muted-foreground text-xs">
            Submitted applications and interview-stage records by Applied date.
          </p>
        </CardHeader>
        <CardContent>
          {metrics.months.length === 0 ? (
            <p className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-8 text-center text-xs text-zinc-400">
              No valid Applied dates are available for a monthly trend.
            </p>
          ) : (
            <div className="grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)] gap-3">
              <div
                className="relative h-44 text-right text-[10px] text-zinc-500 tabular-nums"
                aria-hidden
              >
                {[4, 3, 2, 1, 0].map((tick) => (
                  <span
                    key={tick}
                    className="absolute right-0 -translate-y-1/2"
                    style={{ top: `${8 + (4 - tick) * 21}%` }}
                  >
                    {Math.ceil((maximum * tick) / 4)}
                  </span>
                ))}
              </div>
              <div className="min-w-0">
                <svg
                  className="h-44 w-full"
                  viewBox="0 0 600 180"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Monthly applications and interviews chart"
                >
                  {[0, 1, 2, 3, 4].map((tick) => (
                    <line
                      key={tick}
                      x1="0"
                      x2="600"
                      y1={14 + tick * 38}
                      y2={14 + tick * 38}
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray={tick === 4 ? undefined : "3 5"}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  {metrics.months.map((month, index) => {
                    const unit = 600 / Math.max(1, metrics.months.length);
                    const x = unit * (index + 0.5);
                    const appY = 166 - (month.applications / maximum) * 150;
                    const interviewY = 166 - (month.interviews / maximum) * 150;
                    return (
                      <g key={month.month}>
                        <line
                          x1={x}
                          x2={x}
                          y1="14"
                          y2="166"
                          stroke="rgba(255,255,255,0.04)"
                        />
                        <circle cx={x} cy={appY} r="5" fill="#60a5fa">
                          <title>
                            {formatMonth(month.month)}: {month.applications}{" "}
                            applications
                          </title>
                        </circle>
                        <circle cx={x} cy={interviewY} r="4" fill="#a78bfa">
                          <title>
                            {formatMonth(month.month)}: {month.interviews}{" "}
                            interviews
                          </title>
                        </circle>
                        {index > 0 && (
                          <line
                            x1={unit * (index - 0.5)}
                            x2={x}
                            y1={
                              166 -
                              (metrics.months[index - 1].applications /
                                maximum) *
                                150
                            }
                            y2={appY}
                            stroke="#60a5fa"
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
                <div
                  className="mt-2 grid text-center"
                  style={{
                    gridTemplateColumns: `repeat(${metrics.months.length}, minmax(0,1fr))`,
                  }}
                >
                  {metrics.months.map((month) => (
                    <span
                      key={month.month}
                      className="text-[10px] text-zinc-500"
                    >
                      {formatMonth(month.month)}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-5 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2 rounded-full bg-blue-400" />
                    Applications
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2 rounded-full bg-violet-400" />
                    Interviews
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
