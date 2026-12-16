"use client";

import { useId, useState, type ReactNode } from "react";

export function ActivityReveal({ children }: { children: ReactNode }) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;

  return (
    <div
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
        className="relative z-10 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2"
        onClick={() => {
          if (pinned) setHovered(false);
          setPinned(!pinned);
        }}>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        GitHub activity
      </button>
      <div id={id} hidden={!open} inert aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 opacity-65 blur-[0.45px]">
          {children}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--background)_8%,transparent_76%)]" />
      </div>
    </div>
  );
}
