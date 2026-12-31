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
export function WidgetButton({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const context = useContext(Context);
  if (!context?.widgets.some((widget) => widget.id === id)) return <span>{children}</span>;
  return (
    <button type="button" aria-haspopup="dialog" className={className} onClick={(event) => context.open(id, event.currentTarget)}>
      {children}
    </button>
  );
}

// Already reachable from the identity column, the tabs or the wall.
const placed = new Set(["resume", "focus", "current", "location", "availability", "music", "notepad", "folder", "polaroid", "traffic-insights"]);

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

/** Smaller totals are left off the homepage. */
const minimumVisitors = 100;

/** One line of real visitor data. Nothing is shown when the number is unavailable or small. */
export function VisitorLine() {
  const context = useContext(Context);
  const days = context?.analytics.days ?? 30;
  const sharingUrl = context?.analytics.sharingUrl ?? defaultZappaSharingUrl;
  const [visitors, setVisitors] = useState<number>();
  useEffect(() => {
    let url = "";
    try { url = zappaInsightsUrl(sharingUrl, days); } catch { /* Invalid settings make no request. */ }
    if (!url || days === 60) return;
    const request = new AbortController();
    fetch(url, { credentials: "omit", signal: request.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        const total = data?.metrics?.visitors;
        if (!request.signal.aborted && Number.isFinite(total)) setVisitors(total);
      })
      .catch(() => {});
    return () => request.abort();
  }, [sharingUrl, days]);
  return (
    <p className="studio-visitors">
      {visitors !== undefined && visitors >= minimumVisitors && <WidgetButton id="traffic-insights">{new Intl.NumberFormat("en").format(visitors)} visitors in the last {days} days</WidgetButton>}
    </p>
  );
}
