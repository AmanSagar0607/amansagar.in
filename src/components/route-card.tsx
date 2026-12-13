"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { AnimationControls } from "@/components/animation-controls";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const localStreets = "M-8 32 L81 131 M7 8 L108 126 M22-9 L138 126 M54-10 L170 128 M94-9 L188 99 M128-12 L188 57 M-8 76 L91-7 M-8 105 L126-8 M18 130 L168-7 M65 130 L189 22 M110 130 L188 64 M139 126 L191 84";
const arterialStreets = "M-12 113 C20 111 32 88 47 69 S89 32 125 21 S157 8 190-4 M-10 7 C26 18 46 31 76 39 S127 56 150 77 S177 95 192 98";

const markers = [
  { id: "car", label: "Car", body: "M-8.6-2.4Q-8.4-3.8-6.3-4.1L5.5-4.2Q8.4-4 8.9-2.1V2.1Q8.3 4 5.5 4.2L-6.3 4.1Q-8.4 3.8-8.6 2.4Z", trim: "M2.4-2.8l2.3.7v4.2l-2.3.7zM-4.4-2.2l1.5-.5v5.4l-1.5-.5z", detail: "M6.7-2.7l1.1.6m-1.1 4.8 1.1-.6" },
  { id: "bike", label: "Bike", body: "M-9-1.3a1.3 1.3 0 0 0 0 2.6h4.1L-.4 3.4l4-2.1H9a1.3 1.3 0 0 0 0-2.6H3.6L-.4-3.4l-4.5 2.1Z", trim: "M-4-1h4v2h-4zm5-1 2.6 2L1 2z", detail: "M3.2-3.2v6.4" },
  { id: "truck", label: "Truck", body: "M-10-4.5H3v1h4.6L10-1.9v3.8L7.6 3.5H3v1h-13Z", trim: "M3.8-2.4H6l1.1.7v3.4L6 2.4H3.8z", detail: "M-8-3H1m-9 6h9M8-1.8v3.6" },
  { id: "bus", label: "Bus", body: "M-9.5-3Q-9.5-4.7-7.8-4.7H7.4Q9.5-4.7 9.5-2.9v5.8q0 1.8-2.1 1.8H-7.8Q-9.5 4.7-9.5 3Z", trim: "M6.3-3h1.5v6H6.3zM-8-3h12v1.1H-8zm0 4.9h12V3H-8z", detail: "M-7.5 0H4m4.8-2v4" },
  { id: "rider", label: "Rider", body: "M-9-1.6h3.1l2.2-2.4H1l3.1 2.4H9v3.2H4.1L1 4h-4.7l-2.2-2.4H-9Z", trim: "M-5-1.7h3.4v3.4H-5zM2.5 0a2.2 2.2 0 1 0-4.4 0 2.2 2.2 0 1 0 4.4 0", detail: "M3.5-3.1v6.2m3.4-3.1h1.4" },
  { id: "walking", label: "Walking", body: "M-8-3.4q0-1.6 3-1.6l4 .4q2 .3 2 1.7 0 1.3-2 1.5L-5-1q-3 0-3-2.4Zm7 6.3q0-1.4 2-1.7l4-.4q3 0 3 1.6 0 2.4-3 2.4l-4-.4q-2-.2-2-1.5Z", detail: "M-3.5-4v2M3.6 1.7v2" },
  { id: "ship", label: "Boat", body: "M-8-4.1H2Q6-3.8 10 0 6 3.8 2 4.1H-8L-9 0Z", trim: "M-2.5-2h4.8L5 0 2.3 2h-4.8z", detail: "M-6.7-2.5v5m9.4-2.5H7" },
  { id: "rocket", label: "Rocket", body: "M-3-2.8L-7-5l.6 3.1L-9 0l2.6 1.9L-7 5l4-2.2H0Q5 2.8 10 0 5-2.8 0-2.8Z", trim: "M3.7 0a1.7 1.7 0 1 0-3.4 0 1.7 1.7 0 1 0 3.4 0", detail: "M-7.9 0h2" },
  { id: "message", label: "Message", body: "M-8-3Q-8-5-6-5H6Q8-5 8-3v5q0 2-2 2H1L-4 6V4h-2q-2 0-2-2Z", trim: "M-5-2.5H5v1H-5zm0 2H3v1h-8z", detail: "M-5 2h4" },
  { id: "package", label: "Package", body: "M-7-4.5 2-6l6 3v6L-1 5.5-7 3Z", trim: "M-3-5.1 3-2.5v2l-1.8.5v-1.7L-5-4.5Z", detail: "M-6.4-3.9-1-1.5 7.3-3M-1-1.5v6.3" },
  { id: "pin", label: "Map pin", body: "M9 0Q2 6-2 6a6 6 0 1 1 0-12Q2-6 9 0Z", trim: "M.8 0a2.8 2.8 0 1 0-5.6 0 2.8 2.8 0 1 0 5.6 0" },
  { id: "navigation", label: "Navigation", body: "M9.5 0-7-5.4-4.2 0-7 5.4Z", trim: "M-3.6 0 7.4 0-5.6 4.1Z", detail: "M-3.7-.9 6.3 0" },
] as const;

export type RouteMarker = (typeof markers)[number]["id"];

function MarkerArtwork({ marker, onMap = false }: { marker: RouteMarker; onMap?: boolean }) {
  const paint = useId();
  const shape = markers.find(({ id }) => id === marker) ?? markers[0];

  return (
    <svg aria-hidden="true" viewBox="-11 -7 22 14" x={onMap ? -11 : undefined} y={onMap ? -7 : undefined}
      width={onMap ? 22 : 18} height="14" className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={paint} x2="0" y2="1">
          <stop stopColor="#f5f5f5" />
          <stop offset=".55" stopColor="#a3a3a3" />
          <stop offset="1" stopColor="#525252" />
        </linearGradient>
      </defs>
      {onMap && <ellipse cx="-.5" cy="1" rx="10.4" ry="5.8" fill="#000" opacity=".22" />}
      {marker === "car" && <path d="M-5.7-4.3v8.6M5.3-4.3v8.6" stroke="#171717" strokeWidth="2.7" strokeLinecap="round" />}
      <path d={shape.body} fill={`url(#${paint})`} stroke="#262626" strokeWidth=".65" strokeLinejoin="round" />
      {"trim" in shape && <path d={shape.trim} fill="#262626" />}
      {"detail" in shape && <path d={shape.detail} fill="none" stroke="#fafafa" strokeWidth=".85" strokeLinecap="round" />}
    </svg>
  );
}

export function RouteCard({ origin, destination, path, stats, defaultMarker = "car", customMarker }: {
  origin: { address: string; time: string };
  destination: { address: string; time: string };
  path: string;
  stats: readonly { label: string; value: string }[];
  defaultMarker?: RouteMarker;
  /** Optional right-facing SVG artwork, centered at (0, 0) within a 16 × 16 area. */
  customMarker?: ReactNode;
}) {
  const route = useRef<SVGPathElement>(null);
  const destinationMark = useId();
  const card = useRef<HTMLElement>(null);
  const visible = useInView(card, { once: true, amount: 0.25 });
  const player = useRef<ReturnType<typeof animate> | null>(null);
  const [paused, setPaused] = useState(false);
  const replay = () => {
    setPaused(false);
    setRun((value) => value + 1);
  };
  const [run, setRun] = useState(0);
  const [pose, setPose] = useState<{ x: number; y: number; heading: number }>();
  const [marker, setMarker] = useState<RouteMarker | "custom">(defaultMarker);
  const activeMarker = marker === "custom" && !customMarker ? defaultMarker : marker;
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
      setPose({ x: point.x, y: point.y, heading });
    };

    if (reduceMotion) {
      update(1);
      return;
    }
    update(0);
    if (!visible) return;
    const playback = animate(0, 1, { duration: 3.8, ease: "easeInOut", onUpdate: update });
    player.current = playback;
    return () => {
      playback.stop();
      player.current = null;
    };
  }, [path, reduceMotion, run, visible]);

  useEffect(() => {
    if (paused) player.current?.pause();
    else player.current?.play();
  }, [paused, path, reduceMotion, run, visible]);

  return (
    <section ref={card} className="w-full max-w-xl min-w-0 rounded-2xl border bg-background p-4 shadow-sm">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Trip replay</h3>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={activeMarker} onValueChange={(value) => {
            const preset = markers.find(({ id }) => id === value);
            if (preset) setMarker(preset.id);
            else if (value === "custom" && customMarker) setMarker("custom");
            else return;
            replay();
          }}>
            <SelectTrigger aria-label="Route marker" className="rounded-full text-xs"><SelectValue /></SelectTrigger>
            <SelectContent position="popper" align="end" className="rounded-xl motion-reduce:animate-none">
              {markers.map(({ id, label }) => (
                <SelectItem key={id} value={id}><MarkerArtwork marker={id} />{label}</SelectItem>
              ))}
              {customMarker && <SelectItem value="custom">Custom marker</SelectItem>}
            </SelectContent>
          </Select>
          <AnimationControls label="Trip animation" onReplay={replay} playback={reduceMotion ? undefined : { paused, onToggle: () => setPaused((value) => !value) }} />
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
        <ol className="grid gap-4">
          {[origin, destination].map(({ address, time }, index) => (
            <li key={index} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
              {index === 0 && <span aria-hidden="true" className="absolute top-2 -bottom-5 left-1 w-px bg-foreground/20" />}
              <span aria-hidden="true" className={`relative mt-1 size-2.5 rounded-full border border-foreground/70 ${index ? "bg-foreground" : "bg-background"}`} />
              <div><p className="text-sm font-medium [overflow-wrap:anywhere]">{address}</p><p className="mt-0.5 text-xs text-muted-foreground">{time}</p></div>
            </li>
          ))}
        </ol>
        <svg aria-hidden="true" viewBox="0 0 180 122" className="block aspect-[180/122] w-full overflow-hidden rounded-xl border bg-neutral-100 text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          <defs>
            <marker id={destinationMark} markerWidth="12" markerHeight="12" refX="6" refY="6" markerUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="4" className="fill-background stroke-foreground" strokeWidth="1.5" />
            </marker>
          </defs>
          <g fill="currentColor" opacity=".09">
            <path d="M0 0H38L22 13L0 7Z M117 0H153L142 13L119 18L109 10Z M180 83V122H144L154 107Z" />
            <path d="M23 47l9-8 5 5-9 8z M55 27l9-7 5 5-9 8z M84 25l8-7 6 7-9 7z M123 92l8-7 5 5-9 8z M146 53l7-6 6 6-8 7z M56 109l8-6 6 7-8 6z" />
          </g>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={localStreets} className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="2.8" />
            <path d={localStreets} className="stroke-white dark:stroke-neutral-800" strokeWidth="1.65" />
            <path d={arterialStreets} className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="5" />
            <path d={arterialStreets} className="stroke-white dark:stroke-neutral-800" strokeWidth="3.6" />
            <path d={path} className="stroke-white dark:stroke-neutral-700" strokeWidth="4.8" />
            <path ref={route} d={path} className="stroke-neutral-800 dark:stroke-neutral-100" strokeWidth="1.8" markerEnd={`url(#${destinationMark})`} />
          </g>
          {pose && (
            <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.heading})`}>
              {activeMarker === "custom" ? customMarker : <MarkerArtwork marker={activeMarker} onMap />}
            </g>
          )}
        </svg>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t pt-3">
        {stats.map(({ label, value }) => <div key={label} className="min-w-0 flex-1 basis-16"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-0.5 text-sm font-semibold tabular-nums">{value}</dd></div>)}
      </dl>
    </section>
  );
}
