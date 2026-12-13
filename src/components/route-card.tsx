"use client";

import { useEffect, useId, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { RefreshCw } from "@/components/icons";

export function RouteCard({ origin, destination, path, stats }: {
  origin: { address: string; time: string };
  destination: { address: string; time: string };
  path: string;
  stats: readonly { label: string; value: string }[];
}) {
  const route = useRef<SVGPathElement>(null);
  const destinationMark = useId();
  const card = useRef<HTMLElement>(null);
  const visible = useInView(card, { once: true, amount: 0.25 });
  const [run, setRun] = useState(0);
  const [pose, setPose] = useState("");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const track = route.current;
    if (!track) return;
    const length = track.getTotalLength();
    if (!length) return;

    const update = (fraction: number) => {
      const distance = fraction * length;
      const point = track.getPointAtLength(distance);
      const before = track.getPointAtLength(Math.max(0, distance - 2));
      const after = track.getPointAtLength(Math.min(length, distance + 2));
      const heading = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
      setPose(`translate(${point.x} ${point.y}) rotate(${heading})`);
    };

    if (reduceMotion) {
      update(1);
      return;
    }
    update(0);
    if (!visible) return;
    const playback = animate(0, 1, { duration: 3.8, ease: "easeInOut", onUpdate: update });
    return () => playback.stop();
  }, [path, reduceMotion, run, visible]);

  return (
    <section ref={card} className="w-full max-w-xl min-w-0 rounded-2xl border bg-background p-4 shadow-sm">
      <header className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Trip replay</h3>
        <button type="button" onClick={() => setRun((value) => value + 1)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs hover:bg-muted focus-visible:outline-2">
          <RefreshCw aria-hidden="true" className="size-3.5" /> Replay
        </button>
      </header>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
        <ol className="grid gap-4">
          {[origin, destination].map(({ address, time }, index) => (
            <li key={index} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
              <span aria-hidden="true" className={`mt-1 size-2.5 rounded-full border border-foreground ${index ? "bg-foreground" : "bg-background"}`} />
              <div><p className="text-sm font-medium [overflow-wrap:anywhere]">{address}</p><p className="mt-0.5 text-xs text-muted-foreground">{time}</p></div>
            </li>
          ))}
        </ol>
        <svg aria-hidden="true" viewBox="0 0 180 122" className="block max-h-40 w-full rounded-xl border bg-muted/50 text-foreground">
          <defs>
            <marker id={destinationMark} markerWidth="12" markerHeight="12" refX="6" refY="6" markerUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="4" className="fill-background stroke-foreground" strokeWidth="1.5" />
            </marker>
          </defs>
          <path d="M-8 24L188 102M-12 58L191 44M-8 97L184 81M18-4L86 126M72-8L130 130M151-4L116 126M188 6L15 126" fill="none" stroke="currentColor" strokeOpacity=".11" strokeWidth="4" />
          <path ref={route} d={path} fill="none" stroke="currentColor" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" markerEnd={`url(#${destinationMark})`} />
          {pose && <g transform={pose}>
            <path d="M-5-4h2m6 0h2M-5 4h2m6 0h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="-7" y="-3.7" width="14" height="7.4" rx="2.8" className="fill-foreground stroke-background" strokeWidth="1" />
            <path d="M2-2v4" className="stroke-background" strokeWidth="1.5" />
          </g>}
        </svg>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t pt-3">
        {stats.map(({ label, value }) => <div key={label} className="min-w-0 flex-1 basis-16"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-0.5 text-sm font-semibold tabular-nums">{value}</dd></div>)}
      </dl>
    </section>
  );
}
