"use client";

import { useId, type ReactNode } from "react";

type Metric = { label: string; value: number };
const surface = "w-full max-w-md min-w-0 rounded-3xl border border-foreground/15 bg-background p-4 text-foreground sm:p-5";

function percent(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

export function AllocationChart({ items, title = "Allocation Performance", controls }: {
  items: readonly Metric[];
  title?: string;
  controls?: ReactNode;
}) {
  return (
    <section className={`@container ${surface}`}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {controls}
      </header>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-3 @min-[18rem]:grid-cols-4">
        {items.map(({ label, value }) => {
          const amount = percent(value);
          return (
            <li key={label} className="min-w-0 text-center">
              <div className="relative flex h-28 items-end overflow-hidden rounded-xl bg-muted sm:h-36">
                <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(145deg,transparent_0_4px,currentColor_4px_5px)] text-foreground/10" />
                <div aria-hidden="true" className="relative w-full rounded-xl bg-foreground/75 motion-safe:transition-[height] motion-safe:duration-300" style={{ height: `${amount}%` }} />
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
  const score = percent(value);
  const angle = Math.PI * (1 - score / 100);
  const arc = "M12 58 A48 48 0 0 1 108 58";

  return (
    <section className={surface}>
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
        {score > 0 && <path d={arc} pathLength="100" fill="none" stroke="currentColor" strokeOpacity=".66" strokeWidth="12" strokeDasharray={`${score} 100`} />}
        <circle cx={60 + 48 * Math.cos(angle)} cy={58 - 48 * Math.sin(angle)} r="4" className="fill-background stroke-foreground" strokeWidth="2" />
      </svg>
      {caption && <p className="text-center text-xs text-muted-foreground">{caption}</p>}
    </section>
  );
}
