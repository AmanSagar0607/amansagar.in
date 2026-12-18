"use client";

import { useEffect, useRef, useState } from "react";
import { GlassSurface } from "@/components/ui/glass-surface";

const url = "https://www.zappa.in/api/public/insights?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGMyMDIzZC05NWIxLTQ2ZWUtYTZkMi0zYzNlYmYxNjIzZWUiLCJvd25lciI6InVzZXJfM01LMTU2WTdIdlc2Tjh5U3R6NDFweHY3SHFzIiwic2lkIjoiMGY1ZTU4ZjItNjc0Ny00NzMxLWI1MjgtMTk5MmEwMmU4N2YxIiwiYXVkIjoiemFwcGEtaW5zaWdodHMifQ.xbqRubsNpqji-HdYLiaaPe-rKS8YI3ZCiAMbnQoebMw&days=7";
const number = new Intl.NumberFormat("en");

type Totals = { visitors?: number };
type Insights = {
  metrics?: Totals;
  realtime?: { active_visitors?: number };
  series?: (Totals & { date: string })[];
  refresh_interval_seconds?: number;
};
type State = { status: "loading" | "ready" | "private" | "error"; data?: Insights };

export function TrafficInsights({ expanded = false }: { expanded?: boolean }) {
  const card = useRef<HTMLElement>(null);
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
      if (document.hidden || !card.current?.getClientRects().length) return;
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
    const observer = new ResizeObserver(() => {
      if (card.current?.getClientRects().length && !request) void refresh();
      if (!card.current?.getClientRects().length) { stop(); request = undefined; }
    });
    if (card.current) observer.observe(card.current);
    void refresh();
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const { data, status } = state;
  const online = data?.realtime?.active_visitors;
  const visitors = data?.metrics?.visitors;
  const days = data?.series?.filter(day => Number.isFinite(day.visitors)) ?? [];
  const peak = Math.max(1, ...days.map(day => day.visitors!));
  const points = days.map((day, index) => [days.length === 1 ? 100 : index * 200 / (days.length - 1), 49 - day.visitors! / peak * 45]);
  const line = points.map(([x, y]) => x + "," + y).join(" ");
  const hasTotal = typeof visitors === "number" && Number.isFinite(visitors);
  const message = status === "loading" ? "Loading…"
    : status === "private" ? "Analytics sharing is private or revoked."
    : status === "error" ? (data ? "Visitor data may be stale." : "Analytics unavailable.")
    : !hasTotal && !days.length ? "No visitor data available." : "";

  return (
    <section ref={card} aria-label="Daily visitors" className={expanded ? "w-full min-w-0 space-y-3" : "site-glass-card pointer-events-none w-56 max-w-full overflow-hidden rounded-2xl border p-4"}>
      {!expanded && <GlassSurface />}
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Visitors</h2>
        <span className="text-xs text-muted-foreground">Last 7 days</span>
      </div>
      {hasTotal && <p className="mt-1 text-xl font-semibold tabular-nums">{number.format(visitors)}</p>}
      {status === "ready" && typeof online === "number" && Number.isFinite(online) && online > 0 && (
        <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-border bg-foreground/5 px-2.5 py-1 text-xs font-medium">
          <span aria-hidden="true" className="relative size-2">
            <span className="absolute inset-0 rounded-full bg-current opacity-40 motion-safe:animate-ping" />
            <span className="absolute inset-0 rounded-full bg-current" />
          </span>
          {number.format(online)} online
        </span>
      )}
      {days.length > 0 && (
        <svg viewBox="0 0 200 52" role="img" aria-label={days.map(day => day.date + ": " + number.format(day.visitors!) + " visitors").join(", ")} className="mt-2 h-12 w-full overflow-visible text-foreground">
          {points.length > 1 && <polygon points={"0,52 " + line + " 200,52"} fill="currentColor" opacity=".10" />}
          {points.length > 1
            ? <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            : <circle cx={points[0][0]} cy={points[0][1]} r="3" fill="currentColor" />}
        </svg>
      )}
      {expanded && days.length > 0 && (
        <ul aria-label="Visitors by day" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {days.map(day => (
            <li key={day.date} className="rounded-xl border border-border bg-foreground/5 p-3">
              <time dateTime={day.date} className="block text-xs text-muted-foreground">{day.date}</time>
              <span className="text-sm font-semibold tabular-nums">{number.format(day.visitors!)}</span>
            </li>
          ))}
        </ul>
      )}
      {message && <p role="status" className="mt-2 text-xs text-muted-foreground">{message}</p>}
    </section>
  );
}
