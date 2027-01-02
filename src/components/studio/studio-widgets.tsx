"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PopoverClose } from "@/components/ui/popover";
import { zappaInsightsUrl, defaultZappaSharingUrl } from "@/lib/zappa-sharing";

type StudioWidgets = {
  widgets: { id: string; title: string }[];
  open: (id: string, trigger: HTMLButtonElement) => void;
  analytics: { sharingUrl?: string; days?: 7 | 30 | 60 | 90 };
};
const Context = createContext<StudioWidgets | null>(null);
export const StudioWidgetsProvider = Context.Provider;

/** Opens an existing studio window. Falls back to plain text when the widget is hidden in the CMS. */
export function WidgetButton({ id, className, optional, children }: { id: string; className?: string; /** Shows nothing when the widget is hidden. */ optional?: boolean; children: ReactNode }) {
  const context = useContext(Context);
  if (!context?.widgets.some((widget) => widget.id === id)) return optional ? null : <span>{children}</span>;
  return (
    <button type="button" aria-haspopup="dialog" className={className} onClick={(event) => context.open(id, event.currentTarget)}>
      {children}
    </button>
  );
}

// Already reachable from the identity column, the tabs, the wall or the sections under it.
const placed = new Set(["resume", "focus", "current", "location", "availability", "music", "notepad", "folder", "polaroid", "traffic-insights", "stack", "film-strip", "contact", "latest-post", "github"]);

/** The remaining widgets, listed in the More menu. */
export function StudioWidgetRows() {
  const context = useContext(Context);
  const rows = context?.widgets.filter((widget) => !placed.has(widget.id)) ?? [];
  if (!context || !rows.length) return null;
  return (
    <div className="studio-menu-widgets mt-1 border-t pt-1">
      <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">Around the studio</p>
      <div className="studio-menu-chips">
      {rows.map((widget) => (
        <PopoverClose key={widget.id} asChild>
          <button type="button" aria-haspopup="dialog" className="glass-more-row w-full"
            onClick={(event) => context.open(widget.id, event.currentTarget)}>{widget.title}</button>
        </PopoverClose>
      ))}
      </div>
    </div>
  );
}

/** Real visitor data from Zappa. Nothing is shown when a number is unavailable. */
export function VisitorLine() {
  const context = useContext(Context);
  const days = context?.analytics.days ?? 30;
  const sharingUrl = context?.analytics.sharingUrl ?? defaultZappaSharingUrl;
  const [visitors, setVisitors] = useState<number>();
  const [online, setOnline] = useState<number>();
  useEffect(() => {
    let url = "";
    try { url = zappaInsightsUrl(sharingUrl, days); } catch { /* Invalid settings make no request. */ }
    if (!url || days === 60) return;
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let delay = 15_000;
    async function refresh() {
      clearTimeout(timer);
      if (document.hidden) return;
      try {
        const response = await fetch(url, { credentials: "omit", cache: "no-store", signal: request.signal });
        const data = response.ok ? await response.json() : null;
        if (request.signal.aborted) return;
        const total = data?.metrics?.visitors;
        const active = data?.realtime?.active_visitors;
        const interval = data?.refresh_interval_seconds;
        if (Number.isFinite(total)) setVisitors(total);
        setOnline(Number.isFinite(active) && active >= 0 ? active : undefined);
        if (Number.isFinite(interval) && interval > 0) delay = Math.max(1000, interval * 1000);
      } catch {
        // A stale "online" count would be misleading.
        if (!request.signal.aborted) setOnline(undefined);
      }
      if (!request.signal.aborted) {
        clearTimeout(timer);
        timer = setTimeout(refresh, delay);
      }
    }
    document.addEventListener("visibilitychange", refresh);
    void refresh();
    return () => {
      request.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [sharingUrl, days]);
  const format = new Intl.NumberFormat("en");
  return (
    <div className="studio-visitors">
      {visitors !== undefined && <>
        <p><WidgetButton id="traffic-insights">{format.format(visitors)} {visitors === 1 ? "visitor" : "visitors"} in the last {days} days</WidgetButton></p>
        <p className="studio-live">
          {online !== undefined && <span data-idle={online === 0 || undefined}><i aria-hidden="true" />{format.format(online)} online now</span>}
          <a href="https://www.zappa.in/" target="_blank" rel="noopener noreferrer">by zappa.in ↗</a>
        </p>
      </>}
    </div>
  );
}
