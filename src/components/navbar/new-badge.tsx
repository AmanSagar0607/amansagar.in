import type { ComponentBadgeStyle } from "@/lib/component-showcase";
import { cn } from "@/lib/utils";

const badgeStyles: Record<ComponentBadgeStyle, string> = {
  subtle: "border-foreground/10 bg-muted text-foreground",
  outline: "border-foreground/30 bg-background text-foreground",
  solid: "border-foreground bg-foreground text-background",
};

export function BadgePill({ label, style = "subtle" }: { label: string; style?: ComponentBadgeStyle }) {
  return (
    <span data-slot="badge-pill" className={cn("max-w-full shrink-0 rounded-full border px-1.5 py-0.5 text-[0.6rem] leading-none font-medium tracking-wide uppercase [overflow-wrap:anywhere]", badgeStyles[style])}>
      {label}
    </span>
  );
}

export function NewBadge() {
  return <BadgePill label="New" />;
}
