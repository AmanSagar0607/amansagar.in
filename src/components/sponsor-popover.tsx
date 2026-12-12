"use client";

import { useId, useRef, type ComponentProps } from "react";
import { Advertisement } from "@/components/advertisement";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { SponsorAd } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

type SponsorPopoverProps = Pick<ComponentProps<typeof Popover>, "open" | "onOpenChange"> & {
  ads: SponsorAd[];
  side?: "top" | "bottom";
  className?: string;
  contentClassName?: string;
};

const megaphoneBody = "M5.5 9.5L6.963 9.5A4 4 0 0 0 8.906 8.997L12.976 6.736A2.709 2.709 0 0 1 17 9.103L17 14.897A2.709 2.709 0 0 1 12.976 17.264L8.906 15.003A4 4 0 0 0 6.963 14.5L5.5 14.5A2.5 2.5 0 0 1 3 12A2.5 2.5 0 0 1 5.5 9.5Z";

function SponsorIcon() {
  const id = useId();
  const fill = `${id}-glass-fill`;
  const edge = `${id}-glass-edge`;
  const shine = `${id}-glass-shine`;
  const shineMask = `${id}-shine-mask`;
  const edgeMask = `${id}-edge-mask`;

  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" overflow="visible" className="size-5">
      <defs>
        <linearGradient id={fill} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="24">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.78" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.36" />
        </linearGradient>
        <linearGradient id={edge} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="24">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={shine} gradientUnits="userSpaceOnUse" x1="3.03" y1="6.4" x2="17" y2="17.6">
          <stop offset="0.25" stopColor="#fff" />
          <stop offset="1" stopColor="#9d9d9d" />
        </linearGradient>
        <mask id={shineMask} maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">
          <rect x="-2" y="-2" width="28" height="28" fill={`url(#${shine})`} />
        </mask>
        <mask id={edgeMask} maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">
          <path d={megaphoneBody} fill="none" stroke="#fff" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <path d={megaphoneBody} fill={`url(#${fill})`} mask={`url(#${shineMask})`} />
      <g fill="none" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.44" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 14.5L7.321 19.015A1.2 1.2 0 0 0 8.501 20L9.248 20A1.105 1.105 0 0 0 10.345 18.758L10 16" />
        <path d="M20.5 10L20.5 14" />
      </g>
      <rect x="-2" y="-2" width="28" height="28" fill={`url(#${edge})`} mask={`url(#${edgeMask})`} />
    </svg>
  );
}

export function SponsorPopover({
  ads,
  side = "top",
  className,
  contentClassName,
  ...state
}: SponsorPopoverProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  if (!ads.length) return null;

  return (
    <Popover {...state}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Sponsors"
          title="Sponsors"
          data-slot="sponsor-trigger"
          className={cn(
            "size-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground",
            className,
          )}
        >
          <SponsorIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        side={side}
        align="end"
        sideOffset={12}
        collisionPadding={16}
        aria-label="Homepage sponsors"
        tabIndex={-1}
        className={cn("max-h-[var(--radix-popover-content-available-height)] w-56 max-w-[calc(100vw-2rem)] overflow-auto rounded-lg border-0 bg-transparent p-0 shadow-md motion-reduce:animate-none", contentClassName)}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          contentRef.current?.focus();
        }}
      >
        <Advertisement ads={ads} />
      </PopoverContent>
    </Popover>
  );
}
