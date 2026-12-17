"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { TOCMinimap, useActiveHeading, type TOCItemType } from "@/components/toc-minimap";

const clamp = (value: number) => Math.max(0, Math.min(100, value));

function pointerAngle(event: PointerEvent<HTMLDivElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - (bounds.left + bounds.width / 2);
  const y = event.clientY - (bounds.top + bounds.height / 2);
  return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
}

export function ArticleReadingProgress({ title, items }: { title: string; items: TOCItemType[] }) {
  const headingIds = useMemo(() => items.map(({ url }) => url.replace(/^#/, "")), [items]);
  const activeHeading = useActiveHeading(headingIds, false);
  const readingLabel = items.find(({ url }) => url === `#${activeHeading}`)?.title ?? title;
  const toolbar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ angle: number; percent: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [progress, setProgress] = useState(0);
  const [counter, setCounter] = useState(0);
  const reducedMotion = useReducedMotion();
  const spring = useSpring(0, { stiffness: 240, damping: 32 });
  useMotionValueEvent(spring, "change", (value) => setCounter(Math.round(clamp(value))));

  useEffect(() => {
    const article = toolbar.current?.closest("article");
    if (!article) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (drag.current) return;
        const end = Math.max(1, article.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
        const percent = Math.round(clamp(window.scrollY / end * 100));
        setProgress(percent);
        if (reducedMotion) spring.jump(percent);
        else spring.set(percent);
      });
    };

    const resize = new ResizeObserver(update);
    resize.observe(article);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reducedMotion, spring]);

  function seek(value: number) {
    const article = toolbar.current?.closest("article");
    if (!article) return;
    const percent = Math.round(clamp(value));
    const end = Math.max(0, article.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
    window.scrollTo({ top: end * percent / 100, behavior: "instant" });
    setProgress(percent);
    if (reducedMotion || drag.current) spring.jump(percent);
    else spring.set(percent);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    const angle = pointerAngle(event);
    const percent = angle / 3.6;
    drag.current = { angle, percent: angle < 8 && progress > 50 ? 100 : percent };
    event.currentTarget.setPointerCapture(event.pointerId);
    seek(drag.current.percent);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const angle = pointerAngle(event);
    const delta = (angle - drag.current.angle + 540) % 360 - 180;
    drag.current = { angle, percent: clamp(drag.current.percent + delta / 3.6) };
    seek(drag.current.percent);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    const value = event.key === "Home" ? 0 : event.key === "End" ? 100 :
      Object.hasOwn(steps, event.key) ? progress + steps[event.key] : undefined;
    if (value === undefined) return;
    event.preventDefault();
    seek(value);
  }

  return <><span ref={toolbar} aria-hidden="true" />{mounted && createPortal(
    <div className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex w-fit max-w-[min(21rem,calc(100vw-2rem))] min-w-0 -translate-x-1/2 items-center rounded-full border bg-background/95 pr-2 shadow-sm backdrop-blur">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Reading progress. Drag around the ring or use the arrow keys"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-valuetext={progress + "% read"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onLostPointerCapture={() => { drag.current = null; }}
        onKeyDown={onKeyDown}
        className="relative grid size-9 shrink-0 cursor-grab touch-none select-none place-items-center rounded-full text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 -rotate-90">
          <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-muted" />
          <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
            pathLength="100" strokeDasharray={progress + " 100"} opacity={progress ? 1 : 0} />
        </svg>
        <span aria-hidden="true" className="pointer-events-none font-mono text-[9px] tabular-nums">{reducedMotion ? progress : counter}%</span>
      </div>
      {items.length ? (
        <TOCMinimap items={items} mobile triggerLabel={readingLabel} />
      ) : <p className="min-w-0 truncate pr-3 text-xs font-semibold" title={title}>{title}</p>}
    </div>, document.body)} </>;
}
