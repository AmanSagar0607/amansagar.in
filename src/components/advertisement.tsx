"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState, useSyncExternalStore, type ComponentPropsWithoutRef } from "react";
import type { SponsorAd } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

type AdvertisementProps = ComponentPropsWithoutRef<"aside"> & {
  ads: SponsorAd[];
  interval?: number;
  label?: string;
};

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

const isPageVisible = () => !document.hidden;
const isPageVisibleOnServer = () => true;

function sponsorFavicon(href: string) {
  if (href.startsWith("/") && !href.startsWith("//")) return "/aman-favicon.ico";
  if (!URL.canParse(href)) return undefined;
  const destination = new URL(href);
  if (destination.protocol !== "https:") return undefined;
  return new URL("/favicon.ico", destination.origin).href;
}

function SponsorLogo({ ad }: { ad: SponsorAd }) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const src = [ad.logoUrl, sponsorFavicon(ad.href)].find(
    (url): url is string => !!url && !failedSources.includes(url),
  );
  const shape = "size-8 shrink-0 rounded-md border";

  if (!src) {
    const initials = ad.name.trim().split(/\s+/).slice(0, 2)
      .map((word) => Array.from(word)[0]).join("").toUpperCase();
    return (
      <span aria-hidden="true" data-slot="advertisement-logo" className={cn(shape, "grid place-items-center bg-muted text-[10px] font-semibold")}>
        {initials}
      </span>
    );
  }

  return (
    <Image
      data-slot="advertisement-logo"
      src={src}
      alt=""
      width={32}
      height={32}
      unoptimized
      referrerPolicy="no-referrer"
      className={cn(shape, "object-contain grayscale")}
      onError={() => setFailedSources((sources) => [...sources, src])}
    />
  );
}

export function Advertisement({
  ads,
  interval = 9000,
  label = "Sponsored",
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: AdvertisementProps) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const pageVisible = useSyncExternalStore(subscribeToVisibility, isPageVisible, isPageVisibleOnServer);
  const count = ads.length;
  const canRotate = count > 1 && reducedMotion === false && Number.isFinite(interval) && interval >= 5000;

  const ad = ads[index % count];
  if (!ad) return null;
  const advance = () => setIndex((current) => (current + 1) % count);
  const rotationRunning = pageVisible && !hovered && !focused && !paused;

  return (
    <aside
      aria-label={label}
      {...props}
      data-slot="advertisement"
      className={cn("w-full max-w-56 rounded-lg border bg-background text-foreground", className)}
      onMouseEnter={(event) => { setHovered(true); onMouseEnter?.(event); }}
      onMouseLeave={(event) => { setHovered(false); onMouseLeave?.(event); }}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        onBlur?.(event);
      }}
    >
      <motion.div
        key={ad.id}
        data-slot="advertisement-content"
        initial={reducedMotion === false ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion === false ? 0.22 : 0 }}
        className="p-3"
      >
        <a
          data-slot="advertisement-link"
          href={ad.href}
          rel="sponsored"
          className="group flex min-w-0 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <SponsorLogo key={ad.id + ":" + ad.logoUrl + ":" + ad.href} ad={ad} />
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-sm font-semibold">
              <span className="truncate group-hover:underline">{ad.name}</span>
              <ArrowUpRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
            </span>
            <span data-slot="advertisement-label" className="block text-[11px] text-muted-foreground">{label}</span>
          </span>
        </a>
        <p data-slot="advertisement-description" className="mt-2 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{ad.description}</p>
      </motion.div>
      {count > 1 && (
        <div data-slot="advertisement-controls" className="flex items-center justify-end gap-1 border-t px-2 py-0.5">
          {canRotate && (
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Resume sponsor rotation" : "Pause sponsor rotation"} className="grid min-h-8 min-w-8 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-2">
              {paused ? <Play aria-hidden="true" className="size-3" /> : <Pause aria-hidden="true" className="size-3" />}
            </button>
          )}
          <button type="button" onClick={advance} aria-label="Show next sponsor" className="grid min-h-8 min-w-8 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-2">
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      )}
      {canRotate && (
        <div aria-hidden="true" data-slot="advertisement-progress" className="mx-3 mb-2 h-px overflow-hidden bg-border">
          <style>{`
            @keyframes advertisement-countdown {
              from { transform: scaleX(0); }
              to { transform: scaleX(1); }
            }
          `}</style>
          <div
            key={ad.id + ":" + interval}
            className="h-full origin-left bg-muted-foreground/70 motion-reduce:hidden"
            style={{
              animation: `advertisement-countdown ${interval}ms linear both`,
              animationPlayState: rotationRunning ? "running" : "paused",
            }}
            onAnimationEnd={advance}
          />
        </div>
      )}
    </aside>
  );
}
