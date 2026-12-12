"use client";

import { useRef, type ComponentProps } from "react";
import { MegaphoneGlassIcon } from "@thesvg/ui-react/megaphone";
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
          <MegaphoneGlassIcon aria-hidden="true" className="size-5" />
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
