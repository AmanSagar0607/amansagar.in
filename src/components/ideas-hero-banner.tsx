"use client";

import { PortfolioBanner } from "@/components/portfolio-banner";
import { GlassSurface } from "@/components/ui/glass-surface";

export function IdeasHeroBanner() {
  return <div className="relative isolate w-full rounded-3xl border border-border/40 p-3">
    <GlassSurface />
    <PortfolioBanner compact className="bg-transparent" name="Aman Sagar" tagline="" avatarSrc=""
      showProfile={false} showIllustration={false} siteLabel="amansagar.in" />
  </div>;
}
