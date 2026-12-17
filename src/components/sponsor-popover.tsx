"use client";

import { useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { MegaphoneGlassIcon } from "@thesvg/ui-react/megaphone";
import { XIcon } from "@thesvg/ui-react/x";
import { Advertisement } from "@/components/advertisement";
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePathname } from "next/navigation";
import { sponsorsForPage, type SponsorAd, type PlacedSponsorAd, type SponsorSettings } from "@/lib/sponsors";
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
  const focusOnOpen = useRef(false);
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
          onClick={(event) => {
            focusOnOpen.current = event.currentTarget.getAttribute("aria-expanded") !== "true";
          }}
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
        aria-label="Sponsors"
        tabIndex={-1}
        className={cn(
          "z-[60] max-h-[var(--radix-popover-content-available-height)] w-56 max-w-[calc(100vw-2rem)] overflow-auto rounded-lg border-0 bg-transparent p-0 shadow-md",
          "duration-200 ease-out data-[state=closed]:pointer-events-none data-[state=closed]:duration-150 data-[state=closed]:ease-in motion-reduce:animate-none",
          contentClassName,
        )}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (focusOnOpen.current) contentRef.current?.focus();
          focusOnOpen.current = false;
        }}
      >
        <div className="relative">
          <PopoverClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close sponsors"
              title="Close sponsors"
              className="absolute top-2 right-2 z-10 rounded-full text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-4" />
            </Button>
          </PopoverClose>
          <Advertisement ads={ads} className="[&_[data-slot=advertisement-link]]:pr-8" />
        </div>
      </PopoverContent>
    </Popover>
  );
}

const desktopQuery = "(min-width: 80rem)";
const isDesktop = () => window.matchMedia(desktopQuery).matches;
const isDesktopOnServer = () => false;
const sponsorPreferenceKey = "portfolio:sponsors-dismissed";

function readSponsorPreference() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(sponsorPreferenceKey) === "false";
  } catch {
    return false;
  }
}

function subscribeToDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function DesktopSponsorPopover({
  ads,
  placement,
}: {
  ads: PlacedSponsorAd[];
  placement?: SponsorSettings["placement"];
}) {
  const pathname = usePathname();
  const desktop = useSyncExternalStore(subscribeToDesktop, isDesktop, isDesktopOnServer);
  const [open, setOpen] = useState(readSponsorPreference);
  const top = placement === "top-right";

  return (
    <SponsorPopover
      ads={sponsorsForPage(ads, pathname)}
      open={desktop && open}
      onOpenChange={(value) => {
        setOpen(value);
        try {
          window.localStorage.setItem(sponsorPreferenceKey, String(!value));
        } catch {
          // The mounted popover still retains its state when storage is unavailable.
        }
      }}
      side={top ? "bottom" : "top"}
      className={cn(
        "hidden border bg-background shadow-sm xl:fixed xl:right-5 xl:z-20 xl:inline-flex",
        top ? "xl:top-32" : "xl:bottom-20",
      )}
      contentClassName="hidden xl:block"
    />
  );
}
