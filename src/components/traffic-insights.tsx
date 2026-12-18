"use client";

import { useEffect, useState } from "react";
import { GlassSurface } from "@/components/ui/glass-surface";

const url = "https://www.zappa.in/api/public/insights?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGMyMDIzZC05NWIxLTQ2ZWUtYTZkMi0zYzNlYmYxNjIzZWUiLCJvd25lciI6InVzZXJfM01LMTU2WTdIdlc2Tjh5U3R6NDFweHY3SHFzIiwic2lkIjoiMGY1ZTU4ZjItNjc0Ny00NzMxLWI1MjgtMTk5MmEwMmU4N2YxIiwiYXVkIjoiemFwcGEtaW5zaWdodHMifQ.xbqRubsNpqji-HdYLiaaPe-rKS8YI3ZCiAMbnQoebMw&days=7";
const number = new Intl.NumberFormat("en");
const metrics = [["visitors", "Visitors"], ["pageviews", "Views"]] as const;

type Totals = Partial<Record<(typeof metrics)[number][0], number>>;
type Insights = {
  metrics?: Totals;
  previous?: Totals;
  realtime?: { active_visitors?: number };
  series?: (Totals & { date: string })[];
  refresh_interval_seconds?: number;
};
type State = { status: "loading" | "ready" | "private" | "error"; data?: Insights };

export function TrafficInsights() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let request: AbortController | undefined;
    let delay = 15_000;

    function stop() {
      clearTimeout(timer);
      request?.abort();
    }

    async function refresh() {
      stop();
      if (document.hidden) return;
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch(url, {
          credentials: "omit",
          cache: "no-store",
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 404) {
          setState({ status: "private" });
          return;
        }
        if (!response.ok) throw new Error("Analytics unavailable");
        const data: Insights = await response.json();
        if (controller.signal.aborted) return;
        const interval = data.refresh_interval_seconds;
        if (typeof interval === "number" && Number.isFinite(interval) && interval > 0) {
          delay = Math.max(1000, interval * 1000);
        }
        setState({ status: "ready", data });
      } catch {
        if (!controller.signal.aborted) {
          setState(({ data }) => ({ status: "error", data }));
        }
      } finally {
        if (!controller.signal.aborted && !document.hidden) timer = setTimeout(refresh, delay);
      }
    }

    document.addEventListener("visibilitychange", refresh);
    void refresh();
    return () => {
      stop();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const { data, status } = state;
  const totals = metrics.filter(([key]) => Number.isFinite(data?.metrics?.[key]));
  const comparisons = metrics.filter(([key]) => Number.isFinite(data?.previous?.[key]));
  const active = data?.realtime?.active_visitors;
  const history = data?.series?.filter(row => metrics.some(([key]) => Number.isFinite(row[key])));
  const columns = metrics.filter(([key]) => history?.some(row => Number.isFinite(row[key])));
  const peak = Math.max(1, ...(history ?? []).flatMap(row => columns.flatMap(([key]) => {
    const value = row[key];
    return typeof value === "number" && Number.isFinite(value) ? [value] : [];
  })));
  const empty = !totals.length && !comparisons.length && !Number.isFinite(active) && !history?.length;
  const message = status === "loading" ? "Loading traffic insights…"
    : status === "private" ? "Analytics sharing is private or has been revoked."
    : status === "error" ? (data ? "Analytics may be stale. The latest refresh failed." : "Traffic insights are temporarily unavailable.")
    : empty ? "No traffic insights are available for this period." : "";

  return (
    <div className="site-glass-card mx-4 space-y-4 overflow-hidden rounded-3xl border p-4 sm:p-5">
      <GlassSurface />
      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      {data && !empty && (
        <>
          <dl className="grid gap-3 min-[380px]:grid-cols-2">
            {totals.map(([key, label]) => (
              <div key={key} className="rounded-xl bg-foreground/5 p-3">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{number.format(data.metrics![key]!)}</dd>
              </div>
            ))}
            {typeof active === "number" && Number.isFinite(active) && (
              <div className="rounded-xl bg-foreground/5 p-3">
                <dt className="text-sm text-muted-foreground">Active visitors · last 5 minutes</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{number.format(active)}</dd>
              </div>
            )}
          </dl>
          {comparisons.length > 0 && (
            <p className="text-sm text-muted-foreground">
              Previous 7 days · {comparisons.map(([key, label]) => label + " " + number.format(data.previous![key]!)).join(" · ")}
            </p>
          )}
          {!!history?.length && (
            <figure className="space-y-2">
              <figcaption className="text-sm font-medium">Daily traffic</figcaption>
              <div aria-hidden="true" className="flex h-24 items-end gap-2 border-b border-border px-1">
                {history.map(row => (
                  <div key={row.date} title={row.date} className="flex h-full min-w-0 flex-1 items-end justify-center gap-0.5">
                    {columns.map(([key, label]) => {
                      const value = row[key];
                      return typeof value === "number" && Number.isFinite(value) ? (
                        <span key={key} title={label + ": " + number.format(value)} className={key === "visitors" ? "w-2.5 rounded-t bg-foreground/75" : "w-2.5 rounded-t bg-foreground/30"} style={{ height: Math.max(0, value / peak * 100) + "%" }} />
                      ) : null;
                    })}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {columns.map(([key, label]) => <span key={key} className="inline-flex items-center gap-1.5"><span className={key === "visitors" ? "size-2 rounded-full bg-foreground/75" : "size-2 rounded-full bg-foreground/30"} />{label}</span>)}
              </div>
            </figure>
          )}
          {!!history?.length && (
            <details className="overflow-hidden rounded-xl border border-border">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium hover:bg-foreground/5 focus-visible:outline-offset-[-3px]">View daily data</summary>
              <div className="overflow-x-auto border-t border-border px-4 py-3">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead><tr><th scope="col" className="py-2">Date</th>{columns.map(([key, label]) => <th scope="col" key={key} className="py-2 text-right">{label}</th>)}</tr></thead>
                  <tbody>{history.map(row => (
                    <tr key={row.date} className="border-t border-border">
                      <th scope="row" className="py-2 font-normal">{row.date}</th>
                      {columns.map(([key]) => <td key={key} className="py-2 text-right">{typeof row[key] === "number" && Number.isFinite(row[key]) ? number.format(row[key]) : "—"}</td>)}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </details>
          )}
        </>
      )}
    </div>
  );
}
