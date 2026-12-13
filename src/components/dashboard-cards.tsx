"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "@/components/icons";

const surface = "w-full max-w-sm min-w-0 rounded-2xl border border-foreground/15 bg-background p-4 text-foreground";
const heading = "text-sm font-medium text-muted-foreground";
const figure = "text-2xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]";

export function PartnerRewards({ partners }: {
  partners: readonly { name: string; mark: string; reward: string }[];
}) {
  return (
    <section className={surface}>
      <h3 className={heading}>Partner rewards</h3>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
        {partners.map(({ name, mark, reward }) => (
          <li key={name} className="flex min-w-0 items-center gap-2 rounded-xl border bg-muted/25 p-2">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground font-mono text-xs font-semibold text-background">{mark}</span>
            <span className="grid min-w-0 gap-1 text-xs [overflow-wrap:anywhere]">
              <span className="font-medium">{name}</span>
              <span className="w-fit rounded-md border bg-background px-1 py-0.5 font-mono text-[10px] text-muted-foreground">{reward}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BalanceCard({ title, amount, lastFour, expires }: {
  title: string;
  amount: string;
  lastFour: string;
  expires: string;
}) {
  return (
    <section className={cn(surface, "relative isolate overflow-hidden bg-neutral-900 text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900")}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-12 -right-8 -z-10 size-40 rounded-full border border-current opacity-20 ring-16 ring-current/20" />
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium">{title}</h3>
        <span aria-hidden="true" className="grid h-5 w-7 shrink-0 grid-cols-3 items-center rounded-md border border-current/40 bg-current/10 px-0.5">
          <span className="h-full border-r border-current/40" /><span className="border-t border-current/40" /><span className="h-full border-l border-current/40" />
        </span>
      </div>
      <p className={`${figure} my-5`}>{amount}</p>
      <p className="flex flex-wrap justify-between gap-2 font-mono text-xs">
        <span>•••• {lastFour}</span>
        <span>Expires {expires}</span>
      </p>
    </section>
  );
}

export function QuickLinks({ items }: {
  items: readonly { label: string; href: string; icon: ReactNode }[];
}) {
  return (
    <nav aria-label="Quick links" className={surface}>
      <h3 className={heading}>Quick links</h3>
      <ul className="mt-4 grid grid-cols-3 gap-2">
        {items.map(({ label, href, icon }) => (
          <li key={label} className="min-w-0">
            <a href={href} className="group relative flex h-full min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border bg-muted/25 p-1.5 text-center text-xs transition-colors [overflow-wrap:anywhere] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2">
              <ArrowUpRight aria-hidden="true" className="absolute top-1.5 right-1.5 size-3 text-muted-foreground" />
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg border bg-background motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5">{icon}</span>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function RevenueSummary({ label = "Weekly revenue", amount, change }: {
  label?: string;
  amount: string;
  change: number;
}) {
  const trend = change > 0 ? "Up" : change < 0 ? "Down" : "No change";
  return (
    <section className={`${surface} flex flex-wrap items-center justify-between gap-3`}>
      <div className="min-w-0">
        <h3 className={heading}>{label}</h3>
        <p className={`${figure} mt-1`}>{amount}</p>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2.5 py-1 font-mono text-xs tabular-nums">
        {change !== 0 && <ArrowUpRight aria-hidden="true" className={cn("size-3", change < 0 && "rotate-90")} />}
        {trend} {Math.abs(change)}%
      </span>
    </section>
  );
}

export function PaymentTemplate({ name, description, amount, members, href }: {
  name: string;
  description: string;
  amount: string;
  members: readonly string[];
  href?: string;
}) {
  return (
    <section className={surface}>
      <h3 className={heading}>Payment template</h3>
      <p className={`${figure} mt-2`}>{amount}</p>
      <div className="mt-3 rounded-xl border bg-muted/25 p-3">
        <p className="text-sm font-medium">{name}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        <ul aria-label="Template members" className="mt-3 flex flex-wrap items-center gap-y-1">
          {members.slice(0, 3).map((member) => (
            <li key={member} className="grid size-9 place-items-center rounded-full border-2 border-background bg-muted font-mono text-xs [&+&]:-ml-1">
              <span className="sr-only">{member}</span>
              <span aria-hidden="true">{member.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}</span>
            </li>
          ))}
          {members.length > 3 && <li className="ml-1 rounded-full border bg-background px-2 py-1 text-xs">+{members.length - 3} more</li>}
        </ul>
        {href && <a className="mt-3 inline-block text-xs underline underline-offset-4" href={href}>View template</a>}
      </div>
    </section>
  );
}

export function TrendCard({ title, points, formatValue = String, className, paused = false }: {
  title: string;
  points: readonly { label: string; value: number }[];
  formatValue?: (value: number) => string;
  className?: string;
  paused?: boolean;
}) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const plot = useRef<SVGSVGElement>(null);
  const visible = useInView(plot, { once: true });
  const [selected, setSelected] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const values = points.filter(({ value }) => Number.isFinite(value));
  if (!values.length) return null;

  const active = values.find(({ label }) => label === selected) ?? values[values.length - 1];
  const min = Math.min(...values.map(({ value }) => value));
  const range = Math.max(...values.map(({ value }) => value)) - min || 1;
  const marks = values.map(({ value }, index) => ({
    x: values.length === 1 ? 50 : 4 + (index / (values.length - 1)) * 92,
    y: 38 - ((value - min) / range) * 32,
  }));
  const activeIndex = values.indexOf(active);
  const marker = marks[activeIndex];
  const interactive = values.length > 1;
  const markerTransition = { duration: reduceMotion || dragging ? 0 : 0.2 };

  function selectAt(index: number) {
    setSelected(values[Math.max(0, Math.min(values.length - 1, index))].label);
  }

  function selectFromPointer(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const { x } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    selectAt(Math.round(((x - 4) / 92) * (values.length - 1)));
  }

  function selectFromKeyboard(event: KeyboardEvent<SVGSVGElement>) {
    const steps: Record<string, number> = {
      ArrowLeft: activeIndex - 1,
      ArrowDown: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      ArrowUp: activeIndex + 1,
      Home: 0,
      End: values.length - 1,
    };
    const next = steps[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    selectAt(next);
  }

  return (
    <section aria-labelledby={titleId} className={cn(surface, className)}>
      <h3 id={titleId} className={heading}>{title}</h3>
      <p className={`${figure} mt-2`} aria-live="polite">
        {formatValue(active.value)} <span className="text-xs font-normal text-muted-foreground">{active.label}</span>
      </p>
      <style>{`@keyframes trend-card-draw { to { stroke-dashoffset: 0 } }`}</style>
      <svg
        ref={plot}
        viewBox="0 0 100 44"
        className={cn("mt-2 w-full", interactive && "touch-pan-y cursor-grab rounded-lg outline-offset-2 active:cursor-grabbing focus-visible:outline-2")}
        aria-hidden={interactive ? undefined : true}
        role={interactive ? "slider" : undefined}
        aria-label={interactive ? `Select a point on ${title}` : undefined}
        aria-valuemin={interactive ? 1 : undefined}
        aria-valuemax={interactive ? values.length : undefined}
        aria-valuenow={interactive ? activeIndex + 1 : undefined}
        aria-valuetext={interactive ? `${active.label}, ${formatValue(active.value)}` : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={interactive ? selectFromKeyboard : undefined}
        onPointerDown={interactive ? (event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
          selectFromPointer(event);
        } : undefined}
        onPointerMove={interactive ? (event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) selectFromPointer(event);
        } : undefined}
        onLostPointerCapture={interactive ? () => setDragging(false) : undefined}
      >
        {interactive && <rect width="100" height="44" fill="transparent" />}
        <motion.line y1="3" y2="42" stroke="currentColor" strokeOpacity=".2" strokeWidth="4" strokeLinecap="round"
          initial={false} animate={{ x1: marker.x, x2: marker.x }}
          transition={markerTransition}
        />
        <polyline points={marks.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round"
          pathLength={1}
          className="motion-safe:[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-[trend-card-draw_650ms_ease-out_forwards]"
          style={{ animationPlayState: visible && !paused ? "running" : "paused" }}
        />
        <motion.circle r="2" className="fill-background stroke-foreground"
          initial={false} animate={{ cx: marker.x, cy: marker.y }}
          transition={markerTransition}
        />
      </svg>
      <div role="group" aria-label="Select a data point" className="flex flex-wrap gap-1">
        {values.map(({ label, value }) => (
          <button key={label} type="button" aria-pressed={active.label === label} aria-label={`${label}, ${formatValue(value)}`} onClick={() => setSelected(label)} className="min-h-9 flex-1 cursor-pointer rounded-md px-1 text-xs text-muted-foreground hover:bg-accent aria-pressed:bg-muted aria-pressed:text-foreground focus-visible:outline-2">
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
