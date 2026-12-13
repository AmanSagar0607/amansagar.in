"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Sparkles } from "@/components/icons";

export type Insight = {
  id: string;
  name: string;
  mark: string;
  logoSrc?: string;
  headline: string;
  description: string;
  href: string;
};

export function InsightsCard({ items, title = "Industry Insights" }: {
  items: readonly Insight[];
  title?: string;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const active = items.find((item) => item.id === selectedId) ?? items[0];
  if (!active) return null;

  return (
    <section aria-label={title} className="w-full max-w-sm min-w-0 rounded-3xl border border-foreground/15 bg-background p-4 text-foreground shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2 text-sm font-medium text-muted-foreground">
          <Sparkles aria-hidden="true" className="size-4 shrink-0" />
          {title}
        </h3>
        <a href={active.href} aria-label={`Read more about ${active.name}`} className="grid size-11 shrink-0 place-items-center rounded-full border bg-muted transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2">
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
      <div aria-live="polite" aria-atomic="true" className="grid min-h-36 content-center gap-1 py-4">
        <p className="text-xs text-muted-foreground">{active.name}</p>
        <p className="text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
          <strong className="font-semibold text-foreground">{active.headline}</strong>{" "}
          {active.description}
        </p>
      </div>
      <div role="group" aria-label="Choose an insight" className="flex flex-wrap justify-center gap-1 rounded-2xl border bg-muted/50 p-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.name}
            aria-pressed={item.id === active.id}
            onClick={() => setSelectedId(item.id)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-background font-mono text-sm font-semibold text-muted-foreground transition-colors enabled:hover:text-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {item.logoSrc ? (
              <Image src={item.logoSrc} alt="" width={28} height={28} unoptimized className="size-7 rounded-md object-contain" />
            ) : <span aria-hidden="true">{item.mark}</span>}
          </button>
        ))}
      </div>
    </section>
  );
}
