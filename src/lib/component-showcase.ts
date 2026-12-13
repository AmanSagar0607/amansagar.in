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
  "code-block-command": "Code Block Command",
  "portfolio-banner": "Portfolio Banner"
} as const;

export type ShowcaseComponentId = keyof typeof componentTitles;
export type ShowcaseView = "list" | "grid";

export type ComponentShowcaseSettings = {
  hidden: string[];
  list: string[];
  grid: string[];
};

const gridOrder = Object.keys(componentTitles) as ShowcaseComponentId[];
const listOrder = [...gridOrder].sort((a, b) => componentTitles[a].localeCompare(componentTitles[b], "en"));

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

  function ids(key: keyof ComponentShowcaseSettings): string[] {
    const value = settings[key];
    if (value === undefined) return [];
    if (!Array.isArray(value) || value.length > 200 ||
      value.some((id) => typeof id !== "string" || !/^[a-z][a-z0-9-]{0,63}$/.test(id))) {
      throw new Error("Invalid component gallery entries.");
    }
    return [...new Set<string>(value)];
  }

  return { hidden: ids("hidden"), list: ids("list"), grid: ids("grid") };
}
