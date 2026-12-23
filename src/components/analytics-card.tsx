"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { TrafficInsights } from "./traffic-insights";
import { Skeleton } from "@/components/ui/skeleton";
import { defaultZappaSharingUrl, zappaEmbedUrl } from "@/lib/zappa-sharing";

export function AnalyticsCard({ cardStyle = "custom", sharingUrl = defaultZappaSharingUrl, days = 30, expanded = false, textOnly = false }: {
  cardStyle?: "custom" | "embed";
  sharingUrl?: string;
  days?: 7 | 30 | 60 | 90;
  expanded?: boolean;
  textOnly?: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (cardStyle === "custom") return <TrafficInsights sharingUrl={sharingUrl} days={days} expanded={expanded} textOnly={textOnly} />;

  let src = "";
  try { src = zappaEmbedUrl(sharingUrl, days, resolvedTheme === "dark" ? "dark" : resolvedTheme === "light" ? "light" : "system"); } catch { /* Never frame an unvalidated origin. */ }
  if (!src) return <p role="status" className="text-xs text-muted-foreground">Visitor analytics aren’t configured.</p>;
  return <div className="pointer-events-auto relative z-20 mx-auto w-56 max-w-full" onPointerDown={event => event.stopPropagation()}>
    {mounted ? <iframe src={src} title="Zappa visitor analytics" width={224} height={280} loading="lazy" referrerPolicy="no-referrer" className="block max-w-full rounded-[20px] border-0 bg-transparent" /> : <Skeleton className="h-[280px] w-full rounded-[20px]" />}
    <a href={src} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center text-[10px] text-muted-foreground hover:underline focus-visible:outline-2">Open analytics <span aria-hidden="true" className="ml-1">↗</span></a>
  </div>;
}
