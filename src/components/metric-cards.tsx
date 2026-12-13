"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

type Metric = { label: string; value: number };
const surface = "w-full max-w-md min-w-0 rounded-3xl border border-foreground/15 bg-background p-4 text-foreground sm:p-5";

function percent(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

export function AllocationChart({ items, title = "Allocation Performance", controls, className, paused = false }: {
  items: readonly Metric[];
  title?: string;
  controls?: ReactNode;
  paused?: boolean;
  className?: string;
}) {
  const chart = useRef<HTMLElement>(null);
  const visible = useInView(chart, { once: true, amount: 0.15 });
  return (
    <section ref={chart} className={cn("@container", surface, className)}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {controls}
      </header>
      <style>{`@keyframes allocation-chart-grow { from { scale: 1 0 } }`}</style>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-3 @min-[18rem]:grid-cols-4">
        {items.map(({ label, value }, index) => {
          const amount = percent(value);
          return (
            <li key={label} className="min-w-0 text-center">
              <div className="relative flex h-28 items-end overflow-hidden rounded-xl bg-muted sm:h-36">
                <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(145deg,transparent_0_4px,currentColor_4px_5px)] text-foreground/10" />
                <div
                  aria-hidden="true"
                  className="relative w-full origin-bottom rounded-xl bg-foreground/75 motion-safe:animate-[allocation-chart-grow_480ms_ease-out_both] motion-safe:transition-[height]"
                  style={{ height: `${amount}%`, animationDelay: `${Math.min(index * 45, 180)}ms`, animationPlayState: visible && !paused ? "running" : "paused" }}
                />
                <span className="absolute top-2 left-2 rounded-md bg-background/95 px-1.5 py-0.5 font-mono text-xs tabular-nums">{amount}%</span>
              </div>
              <span className="mt-2 block text-xs text-muted-foreground [overflow-wrap:anywhere]">{label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ScoreGauge({ value, title = "Risk Score", caption, onValueChange, paused = false }: {
  value: number;
  title?: string;
  caption?: string;
  onValueChange?: (value: number) => void;
  paused?: boolean;
}) {
  const hatch = useId();
  const gauge = useRef<HTMLElement>(null);
  const dragging = useRef(false);
  const player = useRef<ReturnType<typeof animate> | null>(null);
  const visible = useInView(gauge, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const score = percent(value);
  const progress = useMotionValue(reduceMotion ? score / 100 : 0);
  const markerX = useTransform(progress, (fraction) => 60 - 48 * Math.cos(Math.PI * fraction));
  const markerY = useTransform(progress, (fraction) => 58 - 48 * Math.sin(Math.PI * fraction));
  const arc = "M12 58 A48 48 0 0 1 108 58";

  useEffect(() => {
    if (reduceMotion || dragging.current) {
      progress.set(score / 100);
      return;
    }
    if (!visible) return;
    const controls = animate(progress, score / 100, { duration: 0.55, ease: "easeOut" });
    player.current = controls;
    return () => {
      controls.stop();
      player.current = null;
    };
  }, [progress, reduceMotion, score, visible]);

  useEffect(() => {
    if (paused) player.current?.pause();
    else player.current?.play();
  }, [paused, reduceMotion, score, visible]);

  function adjustFromPointer(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;

    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const angle = Math.atan2(Math.max(0, 58 - point.y), point.x - 60);
    onValueChange?.(Math.round(100 * (1 - angle / Math.PI)));
  }

  function adjustFromKeyboard(event: KeyboardEvent<SVGSVGElement>) {
    const values: Record<string, number> = {
      ArrowLeft: score - 1,
      ArrowDown: score - 1,
      ArrowRight: score + 1,
      ArrowUp: score + 1,
      PageDown: score - 10,
      PageUp: score + 10,
      Home: 0,
      End: 100,
    };
    const next = values[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    onValueChange?.(percent(next));
  }

  return (
    <section ref={gauge} className={surface}>
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="mt-2 text-4xl leading-none font-semibold tracking-tight tabular-nums">
        {score}<span className="ml-2 text-xl font-normal text-muted-foreground">/ 100</span>
      </p>
      <svg
        viewBox="0 0 120 66"
        className={cn("mx-auto mt-2 block w-full max-w-64 overflow-visible", onValueChange && "touch-none cursor-grab rounded-xl outline-offset-4 active:cursor-grabbing focus-visible:outline-2")}
        aria-hidden={onValueChange ? undefined : true}
        role={onValueChange ? "slider" : undefined}
        aria-label={onValueChange ? `Adjust ${title.toLowerCase()}` : undefined}
        aria-valuemin={onValueChange ? 0 : undefined}
        aria-valuemax={onValueChange ? 100 : undefined}
        aria-valuenow={onValueChange ? score : undefined}
        tabIndex={onValueChange ? 0 : undefined}
        onKeyDown={onValueChange ? adjustFromKeyboard : undefined}
        onPointerDown={onValueChange ? (event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.focus();
          event.currentTarget.setPointerCapture(event.pointerId);
          dragging.current = true;
          adjustFromPointer(event);
        } : undefined}
        onPointerMove={onValueChange ? (event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) adjustFromPointer(event);
        } : undefined}
        onLostPointerCapture={onValueChange ? () => { dragging.current = false; } : undefined}
      >
        <defs>
          <pattern id={hatch} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V3" stroke="currentColor" strokeOpacity=".23" />
          </pattern>
        </defs>
        <path d={arc} fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="12" />
        <path d={arc} fill="none" stroke={`url(#${hatch})`} strokeWidth="12" />
        <motion.path d={arc} fill="none" stroke="currentColor" strokeOpacity=".66" strokeWidth="12" style={{ pathLength: progress }} />
        <motion.circle cx={markerX} cy={markerY} r="4" className="fill-background stroke-foreground" strokeWidth="2" />
      </svg>
      {caption && <p className="text-center text-xs text-muted-foreground">{caption}</p>}
    </section>
  );
}
