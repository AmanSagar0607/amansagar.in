"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { MapPin, MessageCircle, RefreshCw, UserRound } from "@/components/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BikeIcon } from "@thesvg/ui-react/bike";
import { BusIcon } from "@thesvg/ui-react/bus";
import { CarIcon } from "@thesvg/ui-react/car";
import { FootprintsIcon } from "@thesvg/ui-react/footprints";
import { NavigationIcon } from "@thesvg/ui-react/navigation";
import { PackageIcon } from "@thesvg/ui-react/package";
import { RocketIcon } from "@thesvg/ui-react/rocket";
import { ShipIcon } from "@thesvg/ui-react/ship";
import { TruckIcon } from "@thesvg/ui-react/truck";

const localStreets = "M-8 32 L81 131 M7 8 L108 126 M22-9 L138 126 M54-10 L170 128 M94-9 L188 99 M128-12 L188 57 M-8 76 L91-7 M-8 105 L126-8 M18 130 L168-7 M65 130 L189 22 M110 130 L188 64 M139 126 L191 84";
const arterialStreets = "M-12 113 C20 111 32 88 47 69 S89 32 125 21 S157 8 190-4 M-10 7 C26 18 46 31 76 39 S127 56 150 77 S177 95 192 98";

const markers = [
  { id: "car", label: "Car", icon: CarIcon },
  { id: "bike", label: "Bike", icon: BikeIcon },
  { id: "truck", label: "Truck", icon: TruckIcon },
  { id: "bus", label: "Bus", icon: BusIcon },
  { id: "rider", label: "Rider", icon: UserRound },
  { id: "walking", label: "Walking", icon: FootprintsIcon },
  { id: "ship", label: "Boat", icon: ShipIcon },
  { id: "rocket", label: "Rocket", icon: RocketIcon },
  { id: "message", label: "Message", icon: MessageCircle },
  { id: "package", label: "Package", icon: PackageIcon },
  { id: "pin", label: "Map pin", icon: MapPin },
  { id: "navigation", label: "Navigation", icon: NavigationIcon },
] as const;

export type RouteMarker = (typeof markers)[number]["id"];

export function RouteCard({ origin, destination, path, stats, defaultMarker = "car", customMarker }: {
  origin: { address: string; time: string };
  destination: { address: string; time: string };
  path: string;
  stats: readonly { label: string; value: string }[];
  defaultMarker?: RouteMarker;
  /** Optional SVG artwork, centered at (0, 0) and sized to fit a 16 × 16 area. */
  customMarker?: ReactNode;
}) {
  const route = useRef<SVGPathElement>(null);
  const destinationMark = useId();
  const paint = useId();
  const card = useRef<HTMLElement>(null);
  const visible = useInView(card, { once: true, amount: 0.25 });
  const [run, setRun] = useState(0);
  const [pose, setPose] = useState<{ x: number; y: number; heading: number }>();
  const [marker, setMarker] = useState<RouteMarker | "custom">(defaultMarker);
  const activeMarker = marker === "custom" && !customMarker ? defaultMarker : marker;
  const MarkerIcon = markers.find(({ id }) => id === activeMarker)?.icon ?? CarIcon;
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
    return () => playback.stop();
  }, [path, reduceMotion, run, visible]);

  return (
    <section ref={card} className="w-full max-w-xl min-w-0 rounded-2xl border bg-background p-4 shadow-sm">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Trip replay</h3>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={activeMarker} onValueChange={(value) => {
            const preset = markers.find(({ id }) => id === value);
            if (preset) setMarker(preset.id);
            else if (value === "custom" && customMarker) setMarker("custom");
          }}>
            <SelectTrigger aria-label="Route marker" className="rounded-full text-xs"><SelectValue /></SelectTrigger>
            <SelectContent position="popper" align="end" className="rounded-xl motion-reduce:animate-none">
              {markers.map(({ id, label, icon: Icon }) => (
                <SelectItem key={id} value={id}><Icon aria-hidden="true" className="size-4" />{label}</SelectItem>
              ))}
              {customMarker && <SelectItem value="custom">Custom marker</SelectItem>}
            </SelectContent>
          </Select>
          <button type="button" onClick={() => setRun((value) => value + 1)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs hover:bg-muted focus-visible:outline-2">
            <RefreshCw aria-hidden="true" className="size-3.5" /> Replay
          </button>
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
            <linearGradient id={paint} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor="#f5f5f5" />
              <stop offset=".55" stopColor="#a3a3a3" />
              <stop offset="1" stopColor="#525252" />
            </linearGradient>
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
          {pose && (activeMarker === "car" ? (
            <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.heading})`}>
              <ellipse cx="-.7" cy="1" rx="10.4" ry="6" fill="#000" opacity=".2" />
              <path d="M-5.7-4.3v8.6M5.3-4.3v8.6" stroke="#171717" strokeWidth="2.7" strokeLinecap="round" />
              <path d="M2-3.7v-1.1m0 8.5v1.1" stroke="#737373" strokeWidth="1.25" strokeLinecap="round" />
              <path d="M-8.6-2.4Q-8.4-3.8-6.3-4.1L5.5-4.2Q8.4-4 8.9-2.1V2.1Q8.3 4 5.5 4.2L-6.3 4.1Q-8.4 3.8-8.6 2.4Z" fill={`url(#${paint})`} stroke="#262626" strokeWidth=".65" />
              <path d="M2.5-2.7L4.7-2.1V2.1L2.5 2.7ZM-4.4-2.25L-3-2.7V2.7L-4.4 2.25Z" fill="#262626" />
              <rect x="-2.7" y="-2.25" width="4.8" height="4.5" rx=".6" fill="#a3a3a3" stroke="#525252" strokeWidth=".45" />
              <path d="M6.6-2.8l1.1.6m-1.1 5 1.1-.6" stroke="#fafafa" strokeWidth=".85" strokeLinecap="round" />
              <path d="M-7.5-2.5v.8m0 3.4v.8" stroke="#404040" strokeWidth=".75" strokeLinecap="round" />
            </g>
          ) : (
            <g transform={`translate(${pose.x} ${pose.y})`}>
              <circle r="9" className="fill-background stroke-foreground" strokeWidth="1" />
              {activeMarker === "custom" && customMarker
                ? customMarker
                : <MarkerIcon x="-5.75" y="-5.75" width="11.5" height="11.5" className="text-foreground" />}
            </g>
          ))}
        </svg>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t pt-3">
        {stats.map(({ label, value }) => <div key={label} className="min-w-0 flex-1 basis-16"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-0.5 text-sm font-semibold tabular-nums">{value}</dd></div>)}
      </dl>
    </section>
  );
}
