"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { defaultZappaSharingUrl, zappaInsightsUrl } from "@/lib/zappa-sharing";
import { Skeleton } from "@/components/ui/skeleton";
import { GlassSurface } from "@/components/ui/glass-surface";


const number = new Intl.NumberFormat("en");
const VisitorChart = dynamic(() => import("./visitor-chart").then(module => module.VisitorChart), { ssr: false, loading: () => <Skeleton className="h-28 w-full" /> });

type Totals = { visitors?: number; pageviews?: number };
type Insights = {
  metrics?: Totals;
  realtime?: { active_visitors?: number };
  series?: (Totals & { date: string })[];
  refresh_interval_seconds?: number;
};
type State = { status: "loading" | "ready" | "private" | "error" | "unconfigured"; data?: Insights };

export function TrafficInsights({ expanded = false, textOnly = false, days: period = 30, sharingUrl = defaultZappaSharingUrl }: { sharingUrl?: string; days?: 7 | 30 | 60 | 90; expanded?: boolean; textOnly?: boolean }) {
  let url = "";
  try { url = zappaInsightsUrl(sharingUrl, period); } catch { /* Invalid settings must not trigger a request. */ }
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    if (!url) { setState({ status: "unconfigured" }); return; }
    setState({ status: "loading" });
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
  const hasTotal = typeof visitors === "number" && Number.isFinite(visitors);
  const message = status === "loading" ? "Loading…"
    : status === "unconfigured" ? "Visitor analytics aren’t configured."
    : status === "private" ? "Analytics sharing is private or revoked."
    : status === "error" ? (data ? "Visitor data may be stale." : "Analytics unavailable.")
    : !hasTotal && !days.length ? "No visitor data available." : "";


  return (
    <section aria-label="Daily visitors" className={textOnly ? "visitor-footer-row pointer-events-none grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-2 text-sm" : expanded ? "w-full min-w-0 space-y-3" : "site-glass-card pointer-events-none w-56 max-w-full overflow-visible rounded-2xl border p-4"}>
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
      {!textOnly && days.length > 0 && <VisitorChart days={days} expanded={expanded} period={period} />}


      {message && <p role="status" className="mt-2 text-xs text-muted-foreground">{message}</p>}
    </section>
  );
}
