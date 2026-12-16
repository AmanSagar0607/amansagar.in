"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "@/components/icons";

export function ArticleReadingProgress({ title }: { title: string }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    const article = anchor.current?.closest("article");
    const heading = article?.querySelector("header");
    const body = article?.querySelector(".article-body");
    if (!article || !heading || !body) return;

    let frame = 0;
    function update() {
      if (!heading || !body) return;
      const bounds = body.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - window.innerHeight);
      const percent = Math.round(Math.min(1, Math.max(0, -bounds.top / distance)) * 100);
      setProgress(heading.getBoundingClientRect().bottom < 0 && bounds.bottom > 0 ? percent : null);
    }

    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(article);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <>
      <span ref={anchor} hidden />
      {progress !== null && (
        <div className="fixed inset-x-4 top-3 z-30 mx-auto flex max-w-[min(34rem,calc(100%-2rem))] items-center gap-3 rounded-xl border bg-background/95 px-3 shadow-sm backdrop-blur xl:top-20">
          <div className="min-w-0 flex-1 py-2">
            <p className="truncate text-xs font-medium text-foreground" title={title}>{title}</p>
            <progress aria-label="Article reading progress" max={100} value={progress} className="block h-1 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-foreground [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-foreground" />
          </div>
          <span aria-hidden="true" className="font-mono text-xs tabular-nums text-muted-foreground">{progress}%</span>
          <a href="#article-start" aria-label="Back to article title" className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <ArrowUp aria-hidden="true" className="size-4" />
          </a>
        </div>
      )}
    </>
  );
}
