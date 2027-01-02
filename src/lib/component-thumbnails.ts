import type { ShowcaseComponentId } from "@/lib/component-showcase";

/** These have their own animated preview on the wall. */
export type ThumbnailId = Exclude<ShowcaseComponentId, "ai-orb" | "animated-handwriting" | "view-transition-loader" | "signature">;

/** The width each one is drawn at, and the height it then takes, so its tile has the right shape before it loads. */
export const thumbnailSizes: Record<ThumbnailId, [width: number, height: number]> = {
  "allocation-chart": [380, 300], "score-gauge": [380, 300], "sponsor": [380, 300], "avatar-status": [240, 100], "trend-card": [380, 300],
  "revenue-summary": [380, 300], "site-brand-mark": [300, 112], "bio-button": [240, 50], "insights-card": [380, 300], "partner-rewards": [380, 300],
  "balance-card": [380, 300], "quick-links": [380, 300], "payment-template": [380, 300], "skill-spotlight": [380, 300], "connection-hub": [380, 300],
  "workflow-stepper": [380, 300], "halo-link": [380, 300], "route-card": [380, 300], "topography-background": [380, 256], "code-block-command": [380, 200], "portfolio-banner": [520, 300],
};
