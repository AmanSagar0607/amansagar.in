"use client";
import { RidgelineDitherFooter } from "@/components/ui/ridgeline-dither-footer";
import { GlassSurface } from "@/components/ui/glass-surface";
import { ProfileHeroActions } from "@/components/profile-hero-actions";
import { PixelAman } from "@/components/pixel-aman";

import Image from "next/image";
import { useId, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BioButton, BioCard } from "@/components/bio-button";
import { ProfileStatusBadge } from "@/components/profile-status";
import { PortfolioIllustration } from "@/components/portfolio-illustration";
import type { ProfileStatus } from "@/lib/profile-status";

export interface PortfolioBannerProps {
  name: string;
  tagline: string;
  avatarSrc: string;
  portraitOverlay?: ReactNode;
  status?: ProfileStatus;
  bannerText?: string;
  showIllustration?: boolean;
  showPortrait?: boolean;
  showBanner?: boolean;
  showProfile?: boolean;
  paused?: boolean;
  interactive?: boolean;
  profileTrigger?: "banner" | "bio";
  className?: string;
  compact?: boolean;
  siteLabel?: string;
  headingAs?: "h1" | "h2" | "h3";
  avatarAction?: ReactNode;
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
  portraitOverlay,
  status,
  bannerText = "Ideas, built into products.",
  showIllustration = true,
  showPortrait = true,
  showBanner = true,
  showProfile = true,
  paused = false,
  interactive = false,
  profileTrigger = "banner",
  className,
  compact = false,
  siteLabel,
  headingAs: Heading = "h2",
  avatarAction,
  children,
}: PortfolioBannerProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const headline = bannerText.trim();
  const lastSpace = headline.lastIndexOf(" ");
  const openProfile = () => dialog.current?.showModal();
  const opensFromBanner = interactive && profileTrigger === "banner";
  const opensFromBio = interactive && profileTrigger === "bio";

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
      sizes={compact ? "(min-width: 640px) 112px, 72px" : "(min-width: 640px) 144px, 88px"}
      className="rounded-full object-cover grayscale"
    />
  );
  const avatarClasses = cn(
    "relative block rounded-full border-4 border-background bg-muted motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-105 motion-safe:hover:-rotate-3",
    compact ? "size-[4.5rem] sm:size-28" : "size-[5.5rem] sm:size-36",
  );

  return (
    <section aria-labelledby={id} className={cn("@container bg-background", className)}>
      <style>{`
        @keyframes portfolio-banner-draw {
          from { stroke-dashoffset: 1 }
          to { stroke-dashoffset: 0 }
        }
      `}</style>
      {showBanner && <div
        className="relative isolate overflow-hidden text-foreground"
        onPointerMove={showIllustration ? movePattern : undefined}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty("--banner-x");
          currentTarget.style.removeProperty("--banner-y");
        }}
      >
        {className?.includes("home-banner-hero") && <><RidgelineDitherFooter variant="banner" /><GlassSurface /></>}
        {showIllustration && (
          <>
            <PortfolioIllustration className="opacity-30 sm:opacity-45" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-safe:translate-[var(--banner-x,0px)_var(--banner-y,0px)] motion-safe:transition-transform motion-safe:duration-300">
              {panels.map((position) => (
                <div
                  key={position}
                  className={cn("absolute border border-current text-foreground/5", position)}
                  style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 9px, currentColor 9px 10px, transparent 10px 15px)" }}
                />
              ))}
            </div>
          </>
        )}
        <div className={cn("relative flex flex-col items-center justify-center gap-2 px-4 text-center sm:px-6",
          compact ? "min-h-32 pt-3 pb-7 sm:min-h-36 sm:pb-8" : "min-h-40 pt-4 pb-10 sm:min-h-48 sm:gap-3 sm:pb-11")}>
          {siteLabel && <p className="relative z-10 font-mono text-xs font-semibold">{siteLabel}</p>}
          <p className="relative z-10 max-w-full font-sans text-[clamp(1.5rem,5.2cqi,3.5rem)] leading-[1.05] font-bold tracking-[-0.055em] [overflow-wrap:anywhere]">
            {headline.slice(0, lastSpace + 1)}
            <em className="font-serif font-normal">{headline.slice(lastSpace + 1)}</em>
          </p>
          <div aria-hidden="true" className="relative z-10 flex items-start gap-2 font-mono text-[10px] font-semibold tracking-wide sm:gap-3 sm:text-xs">
            <span className="rounded-full bg-neutral-100 px-3 py-1.5 dark:bg-neutral-800 sm:px-4">IDEAS</span>
            <svg className="mt-1.5 h-5 w-14 overflow-visible sm:h-6 sm:w-24" viewBox="0 0 128 32" preserveAspectRatio="none" fill="none" stroke="currentColor">
              <path d="M2 5C37 29 88 32 126 5" pathLength={1} vectorEffect="non-scaling-stroke" style={{ animationPlayState: paused ? "paused" : "running" }} className="[stroke-dasharray:1] motion-safe:animate-[portfolio-banner-draw_850ms_ease-out_both]" />
              <path d="m117 4 9 1-2 9" pathLength={1} vectorEffect="non-scaling-stroke" style={{ animationPlayState: paused ? "paused" : "running" }} className="[stroke-dasharray:1] motion-safe:animate-[portfolio-banner-draw_160ms_730ms_ease-out_both]" />
            </svg>
            <span className="rounded-full bg-neutral-950 px-3 py-1.5 text-white dark:bg-neutral-100 dark:text-neutral-950 sm:px-4">PRODUCTS</span>
          </div>
        </div>
        {opensFromBanner && (
          <button type="button" onClick={openProfile} aria-label={`Open profile for ${name}`} aria-haspopup="dialog" className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4" />
        )}
      </div>}
      {showProfile && <div className={cn("px-4", compact ? "pb-3" : "pb-5 sm:pb-6")}>
        <div className={className?.includes("home-banner-hero") ? "profile-toolbar" : undefined}>
        {showPortrait && <div className={cn("profile-portrait relative z-10 mb-2 w-fit", compact ? "-mt-6 sm:-mt-9" : "-mt-11 sm:-mt-[4.5rem] sm:mb-3")}>
          {opensFromBanner ? (
            <button type="button" onClick={openProfile} aria-label={`Open profile photo and details for ${name}`} aria-haspopup="dialog" className={cn(avatarClasses, "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2")}>
              {portrait}
              {portraitOverlay}
            </button>
          ) : (
            <div className={avatarClasses}>{portrait}{portraitOverlay}</div>
          )}
          <ProfileStatusBadge status={status} />
        </div>}
        {className?.includes("home-banner-hero") && <ProfileHeroActions bio={<BioButton className="profile-bio-action" name={name} tagline={tagline} avatarSrc={avatarSrc}>{children}</BioButton>} />}
        </div>
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-1">
            <Heading id={id} className={cn("min-w-0 text-3xl leading-none font-bold tracking-[-0.055em] [overflow-wrap:anywhere]", compact ? "sm:text-4xl" : "sm:text-5xl")}>{name}</Heading>
            {Heading === "h1" && (avatarAction ?? <PixelAman />)}
          </div>
          {opensFromBio && (
            <BioButton name={name} tagline={tagline} avatarSrc={avatarSrc}>
              {children}
            </BioButton>
          )}
        </div>
        {tagline && <p className="mt-2 font-mono text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{tagline}</p>}
      </div>}
      {opensFromBanner && (
        <BioCard id={`${id}-bio`} dialogRef={dialog} name={name} tagline={tagline} avatarSrc={avatarSrc}>
          {children}
        </BioCard>
      )}
    </section>
  );
}
