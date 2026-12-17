"use client";

import { GlassSurface } from "@/components/ui/glass-surface";

export function IdeasHeroBanner() {
  return <section aria-label="Ideas, built into products" className="relative isolate w-full rounded-3xl border border-border/40 px-3 py-5 text-center">
    <GlassSurface />
    <h2 className="text-xl font-bold leading-tight tracking-tight">
      Ideas, built into <em className="font-serif font-normal">products.</em>
    </h2>
    <div aria-hidden="true" className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[8px]">
      <span className="rounded-full bg-foreground/5 px-2 py-1">IDEAS</span>
      <svg className="h-4 w-6 shrink-0" viewBox="0 0 40 20" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M1 4Q20 21 38 4m-8 0h8l-2 7" />
      </svg>
      <span className="rounded-full bg-foreground px-2 py-1 text-background">PRODUCTS</span>
    </div>
  </section>;
}
