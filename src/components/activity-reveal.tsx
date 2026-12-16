"use client";

import { useId, useState, type ReactNode } from "react";

export function ActivityReveal({ children }: { children: ReactNode }) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;

  return (
    <div className="relative z-30"
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPinned(false); }}
      onKeyDown={event => {
        if (event.key !== "Escape" || !open) return;
        setPinned(false);
        setHovered(false);
        event.currentTarget.querySelector("button")?.focus();
      }}>
      <button type="button" aria-controls={id} aria-expanded={open}
        className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2"
        onClick={() => {
          if (pinned) setHovered(false);
          setPinned(!pinned);
        }}>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        GitHub activity
      </button>
      <div id={id} hidden={!open} className="absolute left-1/2 top-full w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 pt-1">
        <div className="rounded-2xl border border-border bg-background/80 p-3 text-left shadow-lg backdrop-blur-xl">
          {children}
        </div>
      </div>
    </div>
  );
}
