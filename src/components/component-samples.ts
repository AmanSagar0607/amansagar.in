import type { Insight } from "@/components/insights-card";
import type { PackageCommands } from "@/components/ui/code-block-command";
import type { SponsorAd } from "@/lib/sponsors";

/** Example content for the component gallery and its thumbnails. */
export const sampleRewards = [
  { name: "Atlas", mark: "A", reward: "1.5% cashback" },
  { name: "Orbit", mark: "O", reward: "1.1% cashback" },
  { name: "Relay", mark: "R", reward: "3.2% cashback" },
  { name: "Forma", mark: "F", reward: "2.8% cashback" },
];

export const sampleTrend = [
  { label: "Mon", value: 420 },
  { label: "Tue", value: 560 },
  { label: "Wed", value: 470 },
  { label: "Thu", value: 510 },
  { label: "Fri", value: 727 },
  { label: "Sat", value: 640 },
  { label: "Sun", value: 535 },
];

export const assetMetrics = [
  { label: "Bonds", value: 45 },
  { label: "Stocks", value: 85 },
  { label: "ETFs", value: 48 },
  { label: "Crypto", value: 14 },
];

export const regionMetrics = [
  { label: "Americas", value: 74 },
  { label: "Europe", value: 56 },
  { label: "Asia", value: 62 },
  { label: "Global", value: 32 },
];

export const sampleRoute = {
  origin: { address: "Hollywood Boulevard", time: "7:56 PM" },
  destination: { address: "Sunset Strip", time: "8:05 PM" },
  path: "M28 104 L49 72 Q52 68 56 71 L69 80 Q73 82 76 77 L91 52 Q94 48 98 51 L111 61 Q115 64 119 60 L151 25",
  stats: [{ label: "Distance", value: "0.8 mi" }, { label: "Duration", value: "9 min" }, { label: "Max speed", value: "28 mph" }],
};

export const portfolioInsights: Insight[] = [
  {
    id: "zappa",
    name: "Zappa",
    mark: "Z",
    headline: "Browser analytics and crawler analytics see different traffic.",
    description: "Server-side collection can record requests from AI crawlers that skip browser JavaScript.",
    href: "/projects/zappa",
  },
  {
    id: "true-memory",
    name: "True Memory",
    mark: "TM",
    headline: "Persistent memory helps agents resume work across sessions.",
    description: "Retrieval uses relevance and recency to decide which prior context to bring forward.",
    href: "/projects/truememory",
  },
  {
    id: "portfolio",
    name: "Portfolio",
    mark: "A",
    logoSrc: "/brand-dark.png",
    headline: "One ribbon mark, two finishes.",
    description: "The same folded A uses pearl and graphite artwork to stay legible in both themes.",
    href: "/components/site-brand-mark",
  },
];

export const sponsorAds: SponsorAd[] = [
  {
    id: "zappa",
    name: "Zappa",
    href: "/projects/zappa",
    logoUrl: "",
    description: "Privacy-first web analytics for developers. See what brings visitors to your site.",
  },
  {
    id: "true-memory",
    name: "True Memory",
    href: "/projects/truememory",
    logoUrl: "",
    description: "Memory and retrieval for AI agents that need to carry context across conversations.",
  },
];

export const commandDemo: PackageCommands = {
  npm: "npx shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
  pnpm: "pnpm dlx shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
  yarn: "yarn dlx shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
  bun: "bunx --bun shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
};
