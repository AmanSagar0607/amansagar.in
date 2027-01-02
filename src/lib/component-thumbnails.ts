import type { ShowcaseComponentId } from "@/lib/component-showcase";

/** These have their own animated preview on the wall. */
export type ThumbnailId = Exclude<ShowcaseComponentId, "ai-orb" | "animated-handwriting" | "view-transition-loader" | "signature">;

/** The width each one is drawn at, and the height it then takes, so its tile has the right shape before it loads. */
export const thumbnailSizes: Record<ThumbnailId, [width: number, height: number]> = {
  "allocation-chart": [380, 246], "score-gauge": [380, 256], "sponsor": [380, 188], "avatar-status": [240, 96], "trend-card": [380, 290],
  "revenue-summary": [380, 188], "site-brand-mark": [300, 112], "bio-button": [240, 44], "insights-card": [380, 300], "partner-rewards": [380, 193],
  "balance-card": [380, 142], "quick-links": [380, 150], "payment-template": [380, 220], "skill-spotlight": [380, 192], "connection-hub": [380, 257],
  "workflow-stepper": [380, 258], "halo-link": [380, 146], "route-card": [380, 268], "topography-background": [380, 256], "code-block-command": [380, 111], "portfolio-banner": [520, 379],
};
