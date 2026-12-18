"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { xHandle, xProfile } from "@/lib/x-post";

type Widgets = { widgets: { createTimeline: (source: { sourceType: "profile"; screenName: string }, target: HTMLElement, options: Record<string, string | number | boolean>) => Promise<HTMLElement | undefined> } };
let widgetsPromise: Promise<Widgets> | undefined;

function loadWidgets(): Promise<Widgets> {
  const win = window as Window & { twttr?: Widgets };
  if (win.twttr?.widgets) return Promise.resolve(win.twttr);
  if (widgetsPromise) return widgetsPromise;
  widgetsPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://platform.twitter.com/widgets.js"]');
    const script = existing ?? document.createElement("script");
    const timer = window.setTimeout(() => finish(new Error("X widgets unavailable")), 12000);
    function finish(error?: Error) {
      window.clearTimeout(timer);
      script.removeEventListener("load", loaded);
      script.removeEventListener("error", failed);
      if (error || !win.twttr?.widgets) reject(error ?? new Error("X widgets unavailable"));
      else resolve(win.twttr);
    }
    function loaded() { finish(); }
    function failed() { finish(new Error("X widgets blocked")); }
    script.addEventListener("load", loaded, { once: true });
    script.addEventListener("error", failed, { once: true });
    if (!existing) {
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return widgetsPromise;
}

/** Official X profile timeline. No API credentials or feed service. */
export function LatestXPost() {
  const root = useRef<HTMLElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "150px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !target.current) return;
    let cancelled = false;
    const host = document.createElement("div");
    target.current.replaceChildren(host);
    setStatus("loading");
    const timer = window.setTimeout(() => { if (!cancelled) setStatus("unavailable"); }, 15000);
    loadWidgets().then(x => {
      if (cancelled) return;
      return x.widgets.createTimeline({ sourceType: "profile", screenName: xHandle }, host, {
        theme: resolvedTheme === "dark" ? "dark" : "light",
        chrome: "noheader nofooter noborders transparent", height: 460, dnt: true,
      });
    }).then(embed => {
      if (cancelled) return;
      window.clearTimeout(timer);
      if (embed) {
        embed.setAttribute("title", "Latest posts by Aman Sagar on X");
        setStatus("ready");
      } else setStatus("unavailable");
    }).catch(() => {
      if (!cancelled) { window.clearTimeout(timer); setStatus("unavailable"); }
    });
    return () => { cancelled = true; window.clearTimeout(timer); host.remove(); };
  }, [visible, resolvedTheme]);

  return <section ref={root} aria-label="Latest posts on X" className="min-w-0 overflow-hidden rounded-2xl border border-border/50 bg-transparent p-4 text-foreground sm:p-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold">Latest posts</h2>
      <span aria-hidden="true">𝕏</span>
    </div>
    <p role="status" className="text-sm text-muted-foreground">{status === "loading" ? "Loading posts from X…" : status === "unavailable" ? "X posts couldn’t load here. You can read them on X." : ""}</p>
    <div ref={target} hidden={status === "unavailable"} className="w-full min-w-0 [&_iframe]:max-w-full" />
    <a href={xProfile} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">View @{xHandle} on X <span className="sr-only"> (opens in a new tab)</span><span aria-hidden="true"> ↗</span></a>
  </section>;
}
