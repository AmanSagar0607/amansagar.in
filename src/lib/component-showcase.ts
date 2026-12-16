export const componentTitles = {
  "allocation-chart": "Allocation Chart",
  "score-gauge": "Score Gauge",
  "signature": "Animated Signature",
  "sponsor": "Sponsor Card",
  "avatar-status": "Avatar Status",
  "trend-card": "Trend Card",
  "revenue-summary": "Revenue Summary",
  "animated-handwriting": "Animated Handwriting",
  "site-brand-mark": "Ribbon Logo",
  "bio-button": "Bio Button",
  "insights-card": "Insights Card",
  "partner-rewards": "Partner Rewards",
  "balance-card": "Balance Card",
  "quick-links": "Quick Links",
  "payment-template": "Payment Template",
  "skill-spotlight": "Skill Spotlight",
  "connection-hub": "Connection Hub",
  "workflow-stepper": "Workflow Stepper",
  "halo-link": "Halo Link",
  "route-card": "Route Card",
  "ai-orb": "AI Orb",
  "topography-background": "Topography Background",
  "view-transition-loader": "Human ↔ Machine Transition",
  "code-block-command": "Code Block Command",
  "portfolio-banner": "Portfolio Banner"
} as const;

export type ShowcaseComponentId = keyof typeof componentTitles;
export type ShowcaseView = "list" | "grid";
export const componentBadgeStyles = ["subtle", "outline", "solid"] as const;
export type ComponentBadgeStyle = (typeof componentBadgeStyles)[number];
export type ComponentBadge = { id: string; label: string; style: ComponentBadgeStyle };
export const defaultComponentBadge: ComponentBadge = { id: "new", label: "New", style: "subtle" };
export const componentBadgeLimit = 24;
export const componentBadgeLabelLimit = 24;

export type ComponentShowcaseSettings = {
  hidden: string[];
  list: string[];
  grid: string[];
  badges?: ComponentBadge[];
  componentBadges?: Partial<Record<ShowcaseComponentId, string>>;
};

const gridOrder = Object.keys(componentTitles) as ShowcaseComponentId[];
const listOrder = [...gridOrder].sort((a, b) => componentTitles[a].localeCompare(componentTitles[b], "en"));
const isBadgeId = (value: unknown): value is string => typeof value === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(value);

export function componentBadgeFor(id: ShowcaseComponentId, settings?: ComponentShowcaseSettings): ComponentBadge | undefined {
  const badgeId = settings?.componentBadges?.[id];
  return badgeId === defaultComponentBadge.id ? defaultComponentBadge : settings?.badges?.find((badge) => badge.id === badgeId);
}

export function componentOrder(view: ShowcaseView, settings?: ComponentShowcaseSettings): ShowcaseComponentId[] {
  const defaults = view === "list" ? listOrder : gridOrder;
  const available = new Set<string>(defaults);
  return [...new Set([...(settings?.[view] ?? []), ...defaults])]
    .filter((id): id is ShowcaseComponentId => available.has(id));
}

export function validateComponentShowcase(input: unknown): ComponentShowcaseSettings | undefined {
  if (input === undefined) return undefined;
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid component gallery settings.");
  const settings = input as Record<string, unknown>;

  function ids(key: "hidden" | ShowcaseView): string[] {
    const value = settings[key];
    if (value === undefined) return [];
    if (!Array.isArray(value) || value.length > 200 ||
      value.some((id) => !isBadgeId(id))) {
      throw new Error("Invalid component gallery entries.");
    }
    return [...new Set<string>(value)];
  }

  const result: ComponentShowcaseSettings = { hidden: ids("hidden"), list: ids("list"), grid: ids("grid") };
  const badgeIds = new Set([defaultComponentBadge.id]);
  if (settings.badges !== undefined) {
    if (!Array.isArray(settings.badges) || settings.badges.length > componentBadgeLimit) throw new Error("Invalid component badges.");
    result.badges = settings.badges.map((entry: unknown) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid component badge.");
      const badge = entry as Record<string, unknown>;
      if (!isBadgeId(badge.id) || badgeIds.has(badge.id)) throw new Error("Invalid or duplicate component badge ID.");
      const label = typeof badge.label === "string" ? badge.label.trim() : "";
      if (!label || label.length > componentBadgeLabelLimit || /[\p{Cc}\p{Cf}]/u.test(label)) throw new Error(`Use 1–${componentBadgeLabelLimit} visible characters for a badge label.`);
      const style = componentBadgeStyles.find((style) => style === badge.style);
      if (!style) throw new Error("Invalid component badge style.");
      badgeIds.add(badge.id);
      return { id: badge.id, label, style };
    });
  }

  if (settings.componentBadges !== undefined) {
    if (!settings.componentBadges || typeof settings.componentBadges !== "object" || Array.isArray(settings.componentBadges)) {
      throw new Error("Invalid component badge assignments.");
    }
    const assignments: NonNullable<ComponentShowcaseSettings["componentBadges"]> = {};
    for (const [id, badgeId] of Object.entries(settings.componentBadges)) {
      if (!Object.hasOwn(componentTitles, id) || !isBadgeId(badgeId) || !badgeIds.has(badgeId)) {
        throw new Error("Invalid component badge assignment.");
      }
      assignments[id as ShowcaseComponentId] = badgeId;
    }
    result.componentBadges = assignments;
  }

  return result;
}
