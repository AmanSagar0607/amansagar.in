"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { defaultXPostUrl, xProfile } from "@/lib/x-post";

type Widgets = { widgets: { createTweet: (id: string, target: HTMLElement, options: Record<string, string | number | boolean>) => Promise<HTMLElement | undefined> } };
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

/** Official single-post embed. No API credentials or feed service. */
export function LatestXPost({ postUrl = defaultXPostUrl }: { postUrl?: string }) {
  const match = postUrl.match(/^https:\/\/(?:www\.)?(?:x|twitter)\.com\/AmanSagar0607\/status\/(\d{1,25})(?:[?#].*)?$/i);
  const tweetId = match?.[1];
  const link = tweetId ? `https://x.com/AmanSagar0607/status/${tweetId}` : xProfile;
  const target = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    if (!target.current) return;
    if (!tweetId) { setStatus("unavailable"); return; }
    const embedWidth = Math.min(320, Math.max(250, Math.floor(target.current.clientWidth)));
    let cancelled = false;
    const host = document.createElement("div");
    target.current.replaceChildren(host);
    setStatus("loading");
    const timer = window.setTimeout(() => { if (!cancelled) setStatus("unavailable"); }, 8000);
    loadWidgets().then(x => {
      if (cancelled) return;
      return x.widgets.createTweet(tweetId, host, {
        theme: resolvedTheme === "dark" ? "dark" : "light",
        conversation: "none", align: "center", width: embedWidth, dnt: true,
      });
    }).then(embed => {
      if (cancelled) return;
      window.clearTimeout(timer);
      if (embed) {
        embed.setAttribute("title", "Latest post by Aman Sagar on X");
        setStatus("ready");
      } else setStatus("unavailable");
    }).catch(() => {
      if (!cancelled) { window.clearTimeout(timer); setStatus("unavailable"); }
    });
    return () => { cancelled = true; window.clearTimeout(timer); host.remove(); };
  }, [resolvedTheme, tweetId]);

  return <section aria-label="Latest post on X" className="mx-auto w-full max-w-[20rem] min-w-0 overflow-hidden bg-transparent px-1 text-foreground">
    <div className="sr-only">
      <h2 className="text-base font-semibold">Latest post</h2>
      <span aria-hidden="true">𝕏</span>
    </div>
    <p role="status" className="text-sm text-muted-foreground">{status === "loading" ? "Loading post from X…" : status === "unavailable" ? "X posts couldn’t load here. You can read them on X." : ""}</p>
    <div ref={target} hidden={status === "unavailable"} className="w-full min-w-0 [&_iframe]:max-w-full" />
    <a href={link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">View post on X <span className="sr-only"> (opens in a new tab)</span><span aria-hidden="true"> ↗</span></a>
  </section>;
}
