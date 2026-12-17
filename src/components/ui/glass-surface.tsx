"use client";

import { LiquiGlass } from "@liqui-design/glass";
import type { CSSProperties } from "react";

export function GlassSurface() {
  return <LiquiGlass data-glass-surface aria-hidden="true" material="frost" radius={16} frost={0.55}
    style={{ "--lq-tint": "color-mix(in srgb, var(--background) 94%, transparent)", "--lq-tint-deep": "color-mix(in srgb, var(--background) 88%, transparent)" } as CSSProperties}
    className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
    contentClassName="hidden" />;
}
