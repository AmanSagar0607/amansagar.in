"use client";

import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  ExternalLink,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JobConversionCharts } from "@/components/admin/job-conversion-charts";
import { FollowUpCalendar } from "@/components/admin/follow-up-calendar";
import type { AdminJob, JobsResult } from "@/lib/admin/notion-jobs";

const statuses = [
  "All",
  "Saved",
  "Verified",
  "Ready to Apply",
  "Applied",
  "HR Contacted",
  "Recruiter Response",
  "Interview Scheduled",
  "Technical Round",
  "Final Round",
  "Offer Received",
  "Rejected",
  "Withdrawn",
  "Closed / Expired",
];

function statusTone(status: string) {
  if (status === "Offer Received")
    return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
  if (status.includes("Interview") || status.includes("Round"))
    return "border-violet-400/30 bg-violet-400/10 text-violet-300";
  if (status === "Rejected" || status === "Withdrawn")
    return "border-rose-400/30 bg-rose-400/10 text-rose-300";
  if (status === "Applied")
    return "border-blue-400/30 bg-blue-400/10 text-blue-300";
  return "border-amber-400/30 bg-amber-400/10 text-amber-300";
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <Card className="border-white/10 bg-white/[0.03]">
      <CardContent className="p-5">
        <p className="text-muted-foreground text-xs tracking-[0.16em] uppercase">
          {label}
        </p>
        <p className={`mt-3 text-3xl font-semibold ${accent}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

export function JobsWorkspace({ initial }: { initial: JobsResult }) {
  const [result, setResult] = useState(initial);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState<AdminJob | null>(null);
  const [loading, setLoading] = useState(false);

  const jobs = useMemo(
    () =>
      result.jobs.filter((job) => {
        const haystack = [
          job.company,
          job.position,
          job.location,
          job.source,
          job.status,
        ]
          .join(" ")
          .toLowerCase();
        return (
          (!query || haystack.includes(query.toLowerCase())) &&
          (status === "All" || job.status === status)
        );
      }),
    [query, result.jobs, status],
  );
  const count = (value: string) =>
    result.jobs.filter((job) => job.status === value).length;

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/jobs", {
        cache: "no-store",
        credentials: "same-origin",
      });
      setResult((await response.json()) as JobsResult);
    } finally {
      setLoading(false);
    }
  }

  async function changeStatus(job: AdminJob, nextStatus: string) {
    const response = await fetch("/api/admin/jobs", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId: job.id, status: nextStatus }),
    });
    if (!response.ok) return;
    setResult((current) => ({
      ...current,
      jobs: current.jobs.map((item) =>
        item.id === job.id ? { ...item, status: nextStatus } : item,
      ),
    }));
    setSelected((current) =>
      current?.id === job.id ? { ...current, status: nextStatus } : current,
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-neutral-300 uppercase">
            Career workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Job applications
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            Your private application manager. Notion remains the source of
            truth; this admin workspace gives you a faster searchable table and
            detail view.
          </p>
        </div>
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw
            className={loading ? "mr-2 size-4 animate-spin" : "mr-2 size-4"}
          />
          Sync Notion
        </Button>
      </div>

      {!result.configured && (
        <Card className="border-amber-400/30 bg-amber-400/5">
          <CardContent className="flex items-start gap-3 p-5">
            <BriefcaseBusiness className="mt-0.5 size-5 text-amber-300" />
            <div>
              <p className="font-medium">Notion sync is not configured</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Add <code>NOTION_API_KEY</code> and{" "}
                <code>NOTION_DATABASE_ID</code> to the server environment, then
                share the Notion database with your integration.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      {result.error && (
        <Card className="border-rose-400/30 bg-rose-400/5">
          <CardContent className="p-5 text-sm text-rose-200">
            {result.error}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Metric
          label="Total jobs"
          value={result.jobs.length}
          accent="text-foreground"
        />
        <Metric
          label="Applied"
          value={count("Applied")}
          accent="text-blue-300"
        />
        <Metric
          label="Interviews"
          value={
            result.jobs.filter(
              (job) =>
                job.status.includes("Interview") ||
                job.status.includes("Round"),
            ).length
          }
          accent="text-violet-300"
        />
        <Metric
          label="Offers"
          value={count("Offer Received")}
          accent="text-emerald-300"
        />
        <Metric
          label="Follow-ups"
          value={result.jobs.filter((job) => job.nextFollowUp).length}
          accent="text-amber-300"
        />
      </div>

      <FollowUpCalendar jobs={result.jobs} onSelectJob={setSelected} />

      <JobConversionCharts jobs={result.jobs} />

      <Card className="border-white/10 bg-white/[0.03]">
        <CardHeader className="border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">Applications</CardTitle>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <SlidersHorizontal className="size-3.5" />
              {jobs.length} visible
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-3 md:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="text-muted-foreground absolute top-2.5 left-3 size-4" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search company, position, location..."
                className="border-white/10 bg-black/20 pl-9"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full border-white/10 bg-black/20 md:w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground border-b border-white/10 text-xs tracking-wider uppercase">
                <tr>
                  <th className="px-5 py-3 font-medium">Company / position</th>
                  <th className="px-5 py-3 font-medium">Location</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Next follow-up</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr
                    key={job.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-4">
                      <button
                        className="text-left"
                        onClick={() => setSelected(job)}
                      >
                        <p className="font-medium hover:text-neutral-200">
                          {job.company || "Unknown company"}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {job.position || "Untitled role"}
                        </p>
                      </button>
                    </td>
                    <td className="text-muted-foreground px-5 py-4">
                      {job.location || "—"}
                      <span className="block text-xs">{job.workMode}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${statusTone(job.status)}`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="text-muted-foreground px-5 py-4">
                      {job.nextFollowUp || "—"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelected(job)}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
                {jobs.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-muted-foreground px-5 py-14 text-center"
                    >
                      {result.configured
                        ? "No matching applications found."
                        : "Configure Notion to load your applications."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-white/10 bg-[#111113] sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.position || "Job details"}</DialogTitle>
            <DialogDescription>
              {selected?.company || ""}{" "}
              {selected?.location ? `· ${selected.location}` : ""}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={selected.status}
                  onValueChange={(value) => changeStatus(selected, value)}
                >
                  <SelectTrigger className="w-56 border-white/10 bg-black/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses
                      .filter((item) => item !== "All")
                      .map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {selected.companyProfileUrl && (
                  <Button variant="outline" asChild>
                    <a
                      href={selected.companyProfileUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Company profile <ExternalLink className="ml-2 size-4" />
                    </a>
                  </Button>
                )}
                {selected.jobLink && (
                  <Button variant="outline" asChild>
                    <a href={selected.jobLink} target="_blank" rel="noreferrer">
                      Job posting <ExternalLink className="ml-2 size-4" />
                    </a>
                  </Button>
                )}
                {selected.jobDescriptionUrl && (
                  <Button variant="outline" asChild>
                    <a
                      href={selected.jobDescriptionUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Job description <ExternalLink className="ml-2 size-4" />
                    </a>
                  </Button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Location", selected.location],
                  ["Work mode", selected.workMode],
                  ["Salary", selected.salary],
                  ["Experience", selected.experience],
                  ["Applied date", selected.appliedDate],
                  ["Next follow-up", selected.nextFollowUp],
                  ["Source", selected.source],
                  ["Last update", selected.lastUpdate],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-muted-foreground text-xs tracking-wider uppercase">
                      {label}
                    </p>
                    <p className="mt-1 text-sm">{value || "—"}</p>
                  </div>
                ))}
              </div>
              {selected.notes && (
                <div>
                  <p className="text-muted-foreground text-xs tracking-wider uppercase">
                    Notes
                  </p>
                  <p className="mt-2 text-sm leading-6 whitespace-pre-wrap">
                    {selected.notes}
                  </p>
                </div>
              )}
              <a
                href={selected.notionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-sm text-neutral-200 hover:underline"
              >
                Open record in Notion <ExternalLink className="ml-2 size-3.5" />
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
