"use client";

import { LiquiGlass } from "@liqui-design/glass";

/** Shared optical layer. Keep content outside so semantic layouts stay intact. */
export function GlassSurface({ frosted = false }: { frosted?: boolean }) {
  return <LiquiGlass data-glass-surface aria-hidden="true" material="auto" finish="prism" brightness={1} saturation={1.15}
    radius={24} frost={frosted ? 0.55 : 0.08} blur={frosted ? 20 : 1} refraction={frosted ? 16 : 32} bezel={14} edgeShade={0.04} hairline={0.18}
    className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
    contentClassName="hidden" />;
}
