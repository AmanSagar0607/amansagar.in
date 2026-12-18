"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { GlassSurface } from "@/components/ui/glass-surface";

const baseUrl = "https://www.zappa.in/api/public/insights?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGMyMDIzZC05NWIxLTQ2ZWUtYTZkMi0zYzNlYmYxNjIzZWUiLCJvd25lciI6InVzZXJfM01LMTU2WTdIdlc2Tjh5U3R6NDFweHY3SHFzIiwic2lkIjoiMGY1ZTU4ZjItNjc0Ny00NzMxLWI1MjgtMTk5MmEwMmU4N2YxIiwiYXVkIjoiemFwcGEtaW5zaWdodHMifQ.xbqRubsNpqji-HdYLiaaPe-rKS8YI3ZCiAMbnQoebMw&days=";
const number = new Intl.NumberFormat("en");
const dayLabel = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" });

type Totals = { visitors?: number; pageviews?: number };
type Insights = {
  metrics?: Totals;
  realtime?: { active_visitors?: number };
  series?: (Totals & { date: string })[];
  refresh_interval_seconds?: number;
};
type State = { status: "loading" | "ready" | "private" | "error"; data?: Insights };

export function TrafficInsights({ expanded = false, textOnly = false, days: period = 60 }: { days?: 7 | 30 | 60 | 90; expanded?: boolean; textOnly?: boolean }) {
  const url = baseUrl + (period === 60 ? 90 : period);
  const graphId = useId();
  const [hovered, setHovered] = useState<string>();
  const card = useRef<HTMLElement>(null);
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    setState({ status: "loading" });
    setHovered(undefined);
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
  }, [url, period]);

  const { data, status } = state;
  const online = data?.realtime?.active_visitors;
  const visitors = period === 60 ? undefined : data?.metrics?.visitors;
  const history = data?.series?.slice(-period);
  const pageviews = period === 60
    ? history?.length && history.every(day => typeof day.pageviews === "number" && Number.isFinite(day.pageviews))
      ? history.reduce((total, day) => total + day.pageviews!, 0) : undefined
    : data?.metrics?.pageviews;
  const hasPageviews = typeof pageviews === "number" && Number.isFinite(pageviews);
  const days = (data?.series?.filter(day => Number.isFinite(day.visitors)) ?? []).slice(-Math.min(period, 60));
  const selected = days.find(day => day.date === hovered);
  const peak = Math.max(1, ...days.map(day => day.visitors!));
  const points = days.map((day, index) => [days.length === 1 ? 100 : index * 200 / (days.length - 1), 49 - day.visitors! / peak * 45]);
  const line = points.map(([x, y]) => x + "," + y).join(" ");
  const tooltipOffset = expanded ? "4px" : "calc(1rem + 5px)"; // Card padding, border and 4px gap.
  const selectedPoint = points[days.findIndex(day => day.date === hovered)];
  const hasTotal = typeof visitors === "number" && Number.isFinite(visitors);
  const message = status === "loading" ? "Loading…"
    : status === "private" ? "Analytics sharing is private or revoked."
    : status === "error" ? (data ? "Visitor data may be stale." : "Analytics unavailable.")
    : !hasTotal && !days.length ? "No visitor data available." : "";

  return (
    <section ref={card} aria-label="Daily visitors" className={textOnly ? "visitor-footer-row pointer-events-none grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-2 text-sm" : expanded ? "w-full min-w-0 space-y-3" : "site-glass-card pointer-events-none w-56 max-w-full overflow-visible rounded-2xl border p-4"}>
      {!expanded && !textOnly && <GlassSurface />}
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Visitors</h2>
        {!textOnly && <a href="https://www.zappa.in/" target="_blank" rel="noopener noreferrer" className="pointer-events-auto relative z-20 inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2"><Image src="https://www.zappa.in/favicon.ico" unoptimized width={12} height={12} alt="" />zappa.in ↗</a>}
      </div>
      {!textOnly && <p className="mt-1 text-[10px] text-muted-foreground">Last {period} days</p>}
      {status === "loading" && <div aria-hidden="true" className={textOnly ? "flex items-center gap-2" : "mt-2 space-y-3"}>
        <Skeleton className="analytics-shimmer h-6 w-12" />
        {!textOnly && <Skeleton className="analytics-shimmer h-24 w-full" />}
      </div>}
      {textOnly && <a href="https://www.zappa.in/" target="_blank" rel="noopener noreferrer" className="pointer-events-auto relative z-20 col-start-3 row-start-2 inline-flex items-center gap-1 justify-self-end text-xs text-muted-foreground hover:underline"><Image src="https://www.zappa.in/favicon.ico" unoptimized width={12} height={12} alt="" />zappa.in ↗</a>}
      {textOnly ? <>
        {hasTotal && <p className="font-semibold tabular-nums">{number.format(visitors)}</p>}
        {hasPageviews && <p className="col-span-2 row-start-2 text-xs text-muted-foreground">
          Page views <strong className="ml-1 tabular-nums text-foreground">{number.format(pageviews)}</strong>
        </p>}
      </> : (hasTotal || hasPageviews) && (
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 tabular-nums">
          {hasTotal && <p className="text-xl font-semibold">{number.format(visitors)}</p>}
          {hasPageviews && <p className="flex items-baseline gap-1.5 text-xs text-muted-foreground">
            Page views <strong className="text-sm font-semibold text-foreground">{number.format(pageviews)}</strong>
          </p>}
        </div>
      )}
      {status === "ready" && typeof online === "number" && Number.isFinite(online) && online > 0 && (
        <span className={textOnly ? "col-start-3 row-start-1 inline-flex items-center gap-2 text-xs text-muted-foreground" : "mt-2 inline-flex items-center gap-2 rounded-full border border-border bg-foreground/5 px-2.5 py-1 text-xs font-medium"}>
          <span aria-hidden="true" className="relative size-2">
            <span className="absolute inset-0 rounded-full bg-current opacity-40 motion-safe:animate-ping" />
            <span className="absolute inset-0 rounded-full bg-current" />
          </span>
          {number.format(online)} online
        </span>
      )}
      {!textOnly && period > 60 && days.length > 0 && <p className="mt-2 text-[10px] text-muted-foreground">Graph · Last 60 days</p>}
      {!textOnly && days.length > 0 && (
        <div className="pointer-events-auto relative z-20 mt-2" onPointerDown={event => event.stopPropagation()} onPointerLeave={() => setHovered(undefined)}>
          {selected && selectedPoint && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-30 -translate-x-1/2 border-l border-dashed border-foreground/45"
                style={{
                  left: selectedPoint[0] / 2 + "%",
                  top: selectedPoint[1] / 52 * 100 + "%",
                  bottom: "calc(0px - " + tooltipOffset + ")",
                }}
              >
                <span className="absolute -bottom-0.5 -left-px size-1.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-background" />
              </span>
              <div role="tooltip" style={{ marginTop: tooltipOffset }} className="pointer-events-none absolute -inset-x-2 top-full z-20 flex flex-wrap items-center justify-between gap-x-2 rounded-xl border border-border bg-popover/95 px-2 py-2 text-[10px] tabular-nums text-popover-foreground shadow-md backdrop-blur-md">
                <time dateTime={selected.date} className="text-muted-foreground">{dayLabel.format(new Date(selected.date + "T00:00:00Z"))} · {selected.date}</time>
                <span>Visitors <strong>{number.format(selected.visitors!)}</strong></span>
                {typeof selected.pageviews === "number" && Number.isFinite(selected.pageviews) && (
                  <span>Views <strong>{number.format(selected.pageviews)}</strong></span>
                )}
              </div>
            </>
          )}
        <svg viewBox="0 0 200 52" preserveAspectRatio="none" role="img" aria-label={days.map(day => day.date + ": " + number.format(day.visitors!) + " visitors").join(", ")} className="h-12 w-full overflow-visible text-foreground">
          <defs>
            <linearGradient id={graphId} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".24" />
              <stop offset=".5" stopColor="#a5b5ca" stopOpacity=".2" />
              <stop offset="1" stopColor="#a5b5ca" stopOpacity=".035" />
            </linearGradient>
          </defs>
          {points.length > 1
            ? <g strokeLinejoin="round" strokeLinecap="round">
                <polygon points={"0,52 " + line + " 200,52"} fill={"url(#" + graphId + ")"} stroke="currentColor" strokeOpacity=".12" strokeWidth=".7" />
                <polyline points={line} fill="none" stroke="#9eafc5" strokeOpacity=".28" strokeWidth="5" />
                <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2" />
                <polyline points={line} transform="translate(0 -1)" fill="none" stroke="white" strokeOpacity=".65" strokeWidth=".7" />
              </g>
            : <circle cx={points[0][0]} cy={points[0][1]} r="3" fill="currentColor" />}
          {selectedPoint && <circle cx={selectedPoint[0]} cy={selectedPoint[1]} r="3.5" fill="currentColor" stroke="var(--background)" strokeWidth="2" />}
        </svg>
          <div className="absolute inset-x-0 top-0 flex h-12">{days.map(day => <button key={day.date} type="button" aria-label={day.date + ", " + number.format(day.visitors!) + " visitors"} className="h-full min-w-0 flex-1 focus-visible:outline-2" onPointerEnter={() => setHovered(day.date)} onFocus={() => setHovered(day.date)} onBlur={() => setHovered(undefined)} onClick={() => setHovered(day.date)} onKeyDown={event => { if (event.key === "Escape") setHovered(undefined); }} />)}</div>
        </div>
      )}

      {message && <p role="status" className="mt-2 text-xs text-muted-foreground">{message}</p>}
    </section>
  );
}
