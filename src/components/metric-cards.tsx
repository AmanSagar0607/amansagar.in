"use client";

import { useId, useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Metric = { label: string; value: number };
const surface = "w-full max-w-md min-w-0 rounded-3xl border border-foreground/15 bg-background p-4 text-foreground sm:p-5";

function percent(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

export function AllocationChart({ items, title = "Allocation Performance", controls, className }: {
  items: readonly Metric[];
  title?: string;
  controls?: ReactNode;
  className?: string;
}) {
  const chart = useRef<HTMLElement>(null);
  const visible = useInView(chart, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion();
  return (
    <section ref={chart} className={cn("@container", surface, className)}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {controls}
      </header>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-3 @min-[18rem]:grid-cols-4">
        {items.map(({ label, value }, index) => {
          const amount = percent(value);
          return (
            <li key={label} className="min-w-0 text-center">
              <div className="relative flex h-28 items-end overflow-hidden rounded-xl bg-muted sm:h-36">
                <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(145deg,transparent_0_4px,currentColor_4px_5px)] text-foreground/10" />
                <motion.div
                  aria-hidden="true"
                  className="relative w-full rounded-xl bg-foreground/75"
                  initial={false}
                  animate={{ height: reduceMotion || visible ? `${amount}%` : "0%" }}
                  transition={{ duration: reduceMotion ? 0 : 0.48, delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.18), ease: "easeOut" }}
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

export function ScoreGauge({ value, title = "Risk Score", caption }: {
  value: number;
  title?: string;
  caption?: string;
}) {
  const hatch = useId();
  const gauge = useRef<HTMLElement>(null);
  const visible = useInView(gauge, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const score = percent(value);
  const arc = "M12 58 A48 48 0 0 1 108 58";

  return (
    <section ref={gauge} className={surface}>
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="mt-2 text-4xl leading-none font-semibold tracking-tight tabular-nums">
        {score}<span className="ml-2 text-xl font-normal text-muted-foreground">/ 100</span>
      </p>
      <svg aria-hidden="true" viewBox="0 0 120 66" className="mx-auto mt-2 block w-full max-w-64 overflow-visible">
        <defs>
          <pattern id={hatch} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V3" stroke="currentColor" strokeOpacity=".23" />
          </pattern>
        </defs>
        <path d={arc} fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="12" />
        <path d={arc} fill="none" stroke={`url(#${hatch})`} strokeWidth="12" />
        <motion.path d={arc} fill="none" stroke="currentColor" strokeOpacity=".66" strokeWidth="12" initial={false}
          animate={{ pathLength: reduceMotion || visible ? score / 100 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
        />
        <g transform="translate(60 58)">
          <motion.g
            initial={false}
            animate={{ rotate: reduceMotion || visible ? -180 + score * 1.8 : -180 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
            style={{ transformOrigin: "0px 0px" }}
          >
            <circle cx="48" r="4" className="fill-background stroke-foreground" strokeWidth="2" />
          </motion.g>
        </g>
      </svg>
      {caption && <p className="text-center text-xs text-muted-foreground">{caption}</p>}
    </section>
  );
}
