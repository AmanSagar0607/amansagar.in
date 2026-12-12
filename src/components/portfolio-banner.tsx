"use client";

import Image from "next/image";
import { useId, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ProfileStatusBadge, ProfileStatusLabel } from "@/components/profile-status";
import { PortfolioIllustration } from "@/components/portfolio-illustration";
import type { ProfileStatus } from "@/lib/admin/site-settings";

export interface PortfolioBannerProps {
  name: string;
  tagline: string;
  avatarSrc: string;
  status?: ProfileStatus;
  bannerText?: string;
  showIllustration?: boolean;
  interactive?: boolean;
  className?: string;
  siteLabel?: string;
  headingAs?: "h1" | "h2" | "h3";
  children?: ReactNode;
}

const panels = [
  "left-[7%] top-[27%] h-[35%] w-[22%]",
  "bottom-[8%] left-[32%] h-[26%] w-[23%]",
  "right-[6%] top-[13%] h-[55%] w-[32%]",
];

export function PortfolioBanner({
  name,
  tagline,
  avatarSrc,
  status,
  bannerText = "Ideas, built into products.",
  showIllustration = true,
  interactive = false,
  className,
  siteLabel,
  headingAs: Heading = "h2",
  children,
}: PortfolioBannerProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const headline = bannerText.trim();
  const lastSpace = headline.lastIndexOf(" ");
  const openProfile = () => dialog.current?.showModal();

  function movePattern(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const stage = event.currentTarget;
    const { left, top, width, height } = stage.getBoundingClientRect();
    stage.style.setProperty("--banner-x", `${((event.clientX - left) / width - 0.5) * 14}px`);
    stage.style.setProperty("--banner-y", `${((event.clientY - top) / height - 0.5) * 10}px`);
  }

  const portrait = (
    <Image
      src={avatarSrc}
      alt=""
      fill
      unoptimized
      sizes="(min-width: 640px) 144px, 88px"
      className="rounded-full object-cover grayscale"
    />
  );
  const avatarClasses = "relative block size-[5.5rem] rounded-full border-4 border-background bg-muted motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-105 motion-safe:hover:-rotate-3 sm:size-36";

  return (
    <section aria-labelledby={id} className={cn("@container bg-background", className)}>
      <style>{`
        @keyframes portfolio-banner-draw {
          from { stroke-dashoffset: 1 }
          to { stroke-dashoffset: 0 }
        }
      `}</style>
      <div
        className="relative isolate overflow-hidden border-b border-border bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50"
        onPointerMove={movePattern}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty("--banner-x");
          currentTarget.style.removeProperty("--banner-y");
        }}
      >
        {showIllustration ? (
          <PortfolioIllustration className="opacity-30 sm:opacity-45" />
        ) : (
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-foreground/5" viewBox="0 0 960 300" preserveAspectRatio="none" fill="none">
            <path d="M0 16 960 272M0 285 960 19" stroke="currentColor" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-safe:translate-[var(--banner-x,0px)_var(--banner-y,0px)] motion-safe:transition-transform motion-safe:duration-300">
          {panels.map((position) => (
            <div
              key={position}
              className={cn("absolute border border-current text-foreground/5", position)}
              style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 9px, currentColor 9px 10px, transparent 10px 15px)" }}
            />
          ))}
        </div>
        <div className="relative flex min-h-52 flex-col items-center justify-center gap-4 px-4 pt-6 pb-14 text-center sm:min-h-72 sm:gap-5 sm:px-8 sm:pb-20">
          {siteLabel && <p className="font-mono text-xs font-semibold">{siteLabel}</p>}
          <p className="max-w-full font-sans text-[clamp(1.65rem,6.3cqi,4.25rem)] leading-[1.05] font-bold tracking-[-0.055em] [overflow-wrap:anywhere]">
            {headline.slice(0, lastSpace + 1)}
            <em className="font-serif font-normal">{headline.slice(lastSpace + 1)}</em>
          </p>
          <div aria-hidden="true" className="flex items-start gap-2 font-mono text-[10px] font-semibold tracking-wide sm:gap-3 sm:text-xs">
            <span className="rounded-full bg-neutral-100 px-3 py-1.5 dark:bg-neutral-800 sm:px-4">IDEAS</span>
            <svg className="mt-1.5 h-6 w-16 overflow-visible sm:h-8 sm:w-32" viewBox="0 0 128 32" preserveAspectRatio="none" fill="none" stroke="currentColor">
              <path d="M2 5C37 29 88 32 126 5" pathLength={1} vectorEffect="non-scaling-stroke" className="[stroke-dasharray:1] motion-safe:animate-[portfolio-banner-draw_850ms_ease-out_both]" />
              <path d="m117 4 9 1-2 9" pathLength={1} vectorEffect="non-scaling-stroke" className="[stroke-dasharray:1] motion-safe:animate-[portfolio-banner-draw_160ms_730ms_ease-out_both]" />
            </svg>
            <span className="rounded-full bg-neutral-950 px-3 py-1.5 text-white dark:bg-neutral-100 dark:text-neutral-950 sm:px-4">PRODUCTS</span>
          </div>
        </div>
        {interactive && (
          <button type="button" onClick={openProfile} aria-label={`Open profile for ${name}`} aria-haspopup="dialog" className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4" />
        )}
      </div>
      <div className="px-4 pb-5 sm:pb-6">
        <div className="relative z-10 -mt-11 mb-2 w-fit sm:-mt-[4.5rem] sm:mb-3">
          {interactive ? (
            <button type="button" onClick={openProfile} aria-label={`Open profile photo and details for ${name}`} aria-haspopup="dialog" className={cn(avatarClasses, "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2")}>
              {portrait}
            </button>
          ) : (
            <div className={avatarClasses}>{portrait}</div>
          )}
          <ProfileStatusBadge status={status} />
        </div>
        <Heading id={id} className="text-3xl leading-none font-bold tracking-[-0.055em] [overflow-wrap:anywhere] sm:text-5xl">{name}</Heading>
        <p className="mt-2 font-mono text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{tagline}</p>
      </div>
      {interactive && (
        <dialog ref={dialog} aria-labelledby={`${id}-profile`} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-xl border border-border bg-background p-6 text-foreground backdrop:bg-black/55">
          <form method="dialog" className="mb-4 flex justify-end">
            <button type="submit" className="min-h-11 cursor-pointer rounded-full border border-border px-4 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-2">Close</button>
          </form>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative size-24 shrink-0 rounded-full bg-muted">{portrait}</div>
            <ProfileStatusLabel status={status} />
          </div>
          <h2 id={`${id}-profile`} className="text-3xl font-bold tracking-tight">{name}</h2>
          <p className="mt-2 font-mono text-sm text-muted-foreground">{tagline}</p>
          {children && <div className="mt-4 text-sm leading-relaxed">{children}</div>}
        </dialog>
      )}
    </section>
  );
}
