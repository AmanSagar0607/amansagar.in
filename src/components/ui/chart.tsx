"use client";

import { useId, type CSSProperties, type ComponentProps } from "react";
import { ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

export type ChartConfig = Record<string, { label: string; color: string }>;

export function ChartContainer({ config, className, children }: {
  config: ChartConfig;
  className?: string;
  children: ComponentProps<typeof ResponsiveContainer>["children"];
}) {
  const id = useId();
  const colors = Object.fromEntries(Object.entries(config).map(([key, series]) => [`--color-${key}`, series.color]));
  return (
    <div data-chart={id} style={colors as CSSProperties} className={cn("min-w-0 text-xs [&_.recharts-cartesian-axis-tick_text]:fill-zinc-400 [&_.recharts-surface]:outline-none", className)}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>{children}</ResponsiveContainer>
    </div>
  );
}

export const ChartTooltip = Tooltip;
