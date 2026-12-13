"use client";

import Image from "next/image";
import { ArrowUpRight } from "@/components/icons";
import { motion, useReducedMotion } from "motion/react";
import { useState, useSyncExternalStore, type ComponentPropsWithoutRef } from "react";
import type { SponsorAd } from "@/lib/sponsor-ad";
import { cn } from "@/lib/utils";
import { StepPlayer } from "@/components/step-player";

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
      className={cn(shape, "object-contain")}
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
  const [run, setRun] = useState(0);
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
        initial={reducedMotion === false ? { y: 3 } : false}
        animate={{ y: 0 }}
        transition={{ duration: reducedMotion === false ? 0.18 : 0 }}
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
        <div data-slot="advertisement-controls" className="border-t px-2 py-2">
          <StepPlayer
            steps={ads.map(({ id, name }) => ({ id, label: name }))}
            activeIndex={index % count}
            onSelect={setIndex}
            label="Sponsor steps"
            autoplay={canRotate ? {
              duration: interval,
              running: rotationRunning,
              paused,
              onComplete: advance,
              run,
              onReplay: () => {
                setIndex(0);
                setPaused(false);
                setRun((value) => value + 1);
              },
              onToggle: () => setPaused((value) => !value),
            } : undefined}
          />
        </div>
      )}
    </aside>
  );
}
