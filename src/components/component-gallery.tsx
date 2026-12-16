"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { AmanSignature } from "@/components/aman-signature";
import { AnimatedHandwriting } from "@/components/animated-handwriting";
import { Advertisement } from "@/components/advertisement";
import { ArrowUpRight, BookOpen, FileText, LayoutGrid } from "@/components/icons";
import { ComponentDetails } from "@/components/component-details";
import { PortfolioBanner } from "@/components/portfolio-banner";
import { ProfileStatusBadge } from "@/components/profile-status";
import { SiteBrandMark } from "@/components/site-brand-mark";
import { InsightsCard, type Insight } from "@/components/insights-card";
import { BioButton } from "@/components/bio-button";
import { AllocationChart, ScoreGauge } from "@/components/metric-cards";
import { BalanceCard, PartnerRewards, PaymentTemplate, QuickLinks, RevenueSummary, TrendCard } from "@/components/dashboard-cards";
import { ConnectionHub, HaloLink, SkillSpotlight, WorkflowStepper } from "@/components/feature-cards";
import { RouteCard } from "@/components/route-card";
import { AIOrb, defaultAIOrbPalette, type AIOrbPalette, type AIOrbState } from "@/components/ai-orb";
import { TopographyBackground } from "@/components/topography-background";
import { ViewTransitionLoader, type ViewTransitionDirection } from "@/components/view-transition-loader";
import { OrbPalettePicker } from "@/components/orb-palette-picker";
import { ViewToggle } from "@/components/view-toggle";
import { CodeBlockCommand, type PackageCommands } from "@/components/ui/code-block-command";
import { ComponentDocumentation } from "@/components/component-documentation";
import { componentAccessibility } from "@/lib/component-accessibility";
import componentApi from "@/lib/component-api.json";
import { AnimationControls } from "@/components/animation-controls";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { profileStatusLabels, type ProfileStatus } from "@/lib/admin/site-settings";
import type { SponsorAd } from "@/lib/sponsors";
import { cn } from "@/lib/utils";
import { componentBadgeFor, componentOrder, componentTitles, type ComponentBadge, type ComponentShowcaseSettings, type ShowcaseComponentId, type ShowcaseView } from "@/lib/component-showcase";
import { BadgePill } from "@/components/navbar/new-badge";
import styles from "./component-gallery.module.css";

const categories = ["All", "Motion", "Controls", "Layout", "Branding"] as const;
type Category = (typeof categories)[number];

function ViewTransitionDemo() {
  const [direction, setDirection] = useState<ViewTransitionDirection>("human-to-machine");
  const [replay, setReplay] = useState(0);
  return (
    <div className="w-full max-w-sm text-center">
      <ViewTransitionLoader direction={direction} replay={replay} inline />
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {(["human-to-machine", "machine-to-human"] as const).map((option) => (
          <button
            key={option}
            type="button"
            className="min-h-10 rounded-full border px-3 text-xs focus-visible:outline-2 aria-pressed:bg-foreground aria-pressed:text-background"
            aria-pressed={option === direction}
            onClick={() => { setDirection(option); setReplay((value) => value + 1); }}
          >
            {option === "human-to-machine" ? "Human → Machine" : "Machine → Human"}
          </button>
        ))}
      </div>
    </div>
  );
}

function OrbDemo() {
  const [state, setState] = useState<AIOrbState>("idle");
  const [palette, setPalette] = useState<AIOrbPalette>(defaultAIOrbPalette);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AIOrb key={replay} state={state} palette={palette} paused={paused} />
      <div role="group" aria-label="AI orb state" className="flex flex-wrap justify-center gap-1 rounded-2xl border bg-muted/40 p-1">
        {(["idle", "listening", "speaking"] as const).map((mode) => (
          <button key={mode} type="button" aria-pressed={state === mode} onClick={() => setState(mode)} className="min-h-9 cursor-pointer rounded-full px-2.5 text-xs text-muted-foreground capitalize hover:text-foreground focus-visible:outline-2 aria-pressed:bg-foreground aria-pressed:text-background">
            {mode}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-start justify-center gap-2">
        <OrbPalettePicker value={palette} onChange={setPalette} />
        <AnimationControls
          label="AI orb animation"
          playback={{ paused, onToggle: () => setPaused((value) => !value) }}
          onReplay={() => {
            setPaused(false);
            setReplay((value) => value + 1);
          }}
        />
      </div>
    </div>
  );
}

const sampleRewards = [
  { name: "Atlas", mark: "A", reward: "1.5% cashback" },
  { name: "Orbit", mark: "O", reward: "1.1% cashback" },
  { name: "Relay", mark: "R", reward: "3.2% cashback" },
  { name: "Forma", mark: "F", reward: "2.8% cashback" },
];
const sampleTrend = [
  { label: "Mon", value: 420 },
  { label: "Tue", value: 560 },
  { label: "Wed", value: 470 },
  { label: "Thu", value: 510 },
  { label: "Fri", value: 727 },
  { label: "Sat", value: 640 },
  { label: "Sun", value: 535 },
];

const assetMetrics = [
  { label: "Bonds", value: 45 },
  { label: "Stocks", value: 85 },
  { label: "ETFs", value: 48 },
  { label: "Crypto", value: 14 },
];
const regionMetrics = [
  { label: "Americas", value: 74 },
  { label: "Europe", value: 56 },
  { label: "Asia", value: 62 },
  { label: "Global", value: 32 },
];

const sampleRoute = {
  origin: { address: "Hollywood Boulevard", time: "7:56 PM" },
  destination: { address: "Sunset Strip", time: "8:05 PM" },
  path: "M28 104 L49 72 Q52 68 56 71 L69 80 Q73 82 76 77 L91 52 Q94 48 98 51 L111 61 Q115 64 119 60 L151 25",
  stats: [{ label: "Distance", value: "0.8 mi" }, { label: "Duration", value: "9 min" }, { label: "Max speed", value: "28 mph" }],
};

function AllocationDemo() {
  const [group, setGroup] = useState("Asset class");
  return <ReplayDemo>{(paused) => <AllocationChart paused={paused} className="max-w-none" items={group === "Region" ? regionMetrics : assetMetrics} controls={
    <Select value={group} onValueChange={setGroup}>
      <SelectTrigger aria-label="Group allocation by" className="min-h-10 rounded-full bg-background text-xs"><SelectValue /></SelectTrigger>
      <SelectContent position="popper" align="end" className="rounded-xl motion-reduce:animate-none">
        <SelectItem value="Asset class">Asset class</SelectItem>
        <SelectItem value="Region">Region</SelectItem>
      </SelectContent>
    </Select>
  } />}</ReplayDemo>;
}

function GaugeDemo() {
  const [score, setScore] = useState(72);
  return <ReplayDemo>{(paused) => <ScoreGauge paused={paused} value={score} onValueChange={setScore} caption="Drag the ball to adjust the score" />}</ReplayDemo>;
}

const portfolioInsights: Insight[] = [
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

const sponsorAds: SponsorAd[] = [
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

const previewStates = ["online", "focus", "do-not-disturb"] as const satisfies readonly ProfileStatus[];
const commandDemo: PackageCommands = {
  npm: "npx shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
  pnpm: "pnpm dlx shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
  yarn: "yarn dlx shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
  bun: "bunx --bun shadcn@latest add https://www.amansagar.in/r/ai-orb.json",
};

const sourceRoot = "https://github.com/AmanSagar0607/amansagar.in/blob/main/src/components";

function ReplayDemo({ children }: { children: (paused: boolean) => ReactNode }) {
  const [replay, setReplay] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div key={replay} className="flex w-full min-w-0 justify-center">
        {children(paused)}
      </div>
      {!reduceMotion && <AnimationControls
        label="Preview animation"
        onReplay={() => { setPaused(false); setReplay((value) => value + 1); }}
        playback={{ paused, onToggle: () => setPaused((value) => !value) }}
      />}
    </div>
  );
}

function StatusDemo({ avatarSrc }: { avatarSrc: string }) {
  const [status, setStatus] = useState<(typeof previewStates)[number]>("online");
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="relative size-20 rounded-full border-2 border-background bg-muted">
        <Image src={avatarSrc} alt="" fill unoptimized sizes="80px" className="rounded-full object-cover grayscale" />
        <ProfileStatusBadge status={status} />
      </div>
      <div role="group" aria-label="Preview avatar status" className="flex flex-wrap justify-center gap-1">
        {previewStates.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
            className="min-h-8 cursor-pointer rounded-full border px-2 text-xs text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {profileStatusLabels[value]}
          </button>
        ))}
      </div>
    </div>
  );
}

type Demo = {
  id: ShowcaseComponentId;
  description: string;
  category: Exclude<Category, "All">;
  source: string;
  usage: string;
  explanation: string;
  designPrompt?: string;
  preview: ReactNode;
  flushPreview?: boolean;
  size?: "compact" | "wide" | "full";
};

type GalleryDemo = Demo & { badge?: ComponentBadge };

function ShowcaseCard({ demo, list = false }: { demo: GalleryDemo; list?: boolean }) {
  const title = componentTitles[demo.id];
  const href = `/components/${demo.id}`;
  const caption = (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
      <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
      {demo.badge && <BadgePill label={demo.badge.label} style={demo.badge.style} />}
    </span>
  );
  const details = (
    <Link href={href} aria-label={`Open ${title} details`} className={list
      ? "flex min-h-12 w-full items-center justify-between gap-2 rounded-lg border border-border/70 bg-background px-3 py-2 text-sm font-medium hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2"
      : "inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background text-muted-foreground hover:text-foreground focus-visible:outline-2"}>
      {list && caption}
      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
    </Link>
  );
  if (list) return <li id={demo.id} className="flex min-w-0 scroll-mt-24">{details}</li>;

  return (
    <article
      id={demo.id}
      aria-labelledby={`${demo.id}-heading`}
      data-size={demo.size}
      className={cn(
        "group/card flex min-w-0 scroll-mt-24 flex-col gap-3 rounded-xl border border-border/70 bg-background p-3 sm:p-4",
        styles.card,
      )}
    >
      <PreviewStage demo={demo} />
      <div className="flex min-h-10 items-center justify-between gap-3 px-1">
        <h2 id={`${demo.id}-heading`} className="min-w-0 text-sm font-medium"><Link href={href} className="hover:underline">{caption}</Link></h2>
        {details}
      </div>
    </article>
  );
}

function PreviewStage({ demo, expanded = false }: { demo: Demo; expanded?: boolean }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0.9, y: 4 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}
      className={cn(
        "min-w-0 flex-1",
        expanded ? "rounded-xl border bg-muted/25" : "rounded-lg border border-border/60 bg-muted/25",
        demo.flushPreview
          ? cn("overflow-hidden", expanded && "rounded-t-xl")
          : cn(
            "grid grid-cols-1 place-items-center",
            expanded
              ? "min-h-64 px-4 py-6 sm:min-h-80 sm:px-5 sm:py-8 lg:px-7"
              : "min-h-48 px-2 py-5 sm:px-4 sm:py-7",
          ),
      )}
    >
      {demo.preview}
    </motion.div>
  );
}

export function ComponentGallery({
  name,
  avatarSrc,
  tagline,
  status,
  siteLabel,
  bio,
  showcaseSettings,
  detailId,
}: {
  name: string;
  avatarSrc: string;
  tagline: string;
  status?: ProfileStatus;
  siteLabel: string;
  bio?: string;
  showcaseSettings?: ComponentShowcaseSettings;
  detailId?: ShowcaseComponentId;
}) {
  const [category, setCategory] = useState<Category>("All");
  const [view, setView] = useState<ShowcaseView>("grid");
  const demos: Demo[] = [
    {
      id: "allocation-chart",
      size: "wide",
      category: "Controls",
      description: "Compare sample percentage values across categories.",
      source: "metric-cards.tsx",
      usage: 'import { AllocationChart } from "@/components/metric-cards";\n\n<AllocationChart items={[{ label: "Bonds", value: 45 }, { label: "Stocks", value: 85 }]} />',
      explanation: "Each bar fills from the bottom. The grid switches to two columns when the card is narrow. Change the demo grouping to compare another set of sample values.",
      preview: <AllocationDemo />,
    },
    {
      id: "score-gauge",
      category: "Controls",
      description: "Read a score out of 100 on a semicircular scale.",
      source: "metric-cards.tsx",
      usage: 'import { useState } from "react";\nimport { ScoreGauge } from "@/components/metric-cards";\n\nfunction Example() {\n  const [score, setScore] = useState(72);\n  return <ScoreGauge value={score} onValueChange={setScore} />;\n}',
      explanation: "Drag the ball or tap the arc to set the score. With the gauge focused, use the arrow keys, Page Up or Down, Home, or End.",
      preview: <GaugeDemo />,
    },
    {
      id: "signature",
      size: "compact",
      category: "Motion",
      description: "Handwritten strokes drawn in sequence.",
      source: "aman-signature.tsx",
      explanation: "Each SVG stroke animates its path length in writing order when the signature enters view. Replay remounts the drawing, and reduced-motion mode shows the finished signature.",
      usage: 'import { AmanSignature } from "@/components/aman-signature";\n\n<AmanSignature />',
      preview: <ReplayDemo>{(paused) => <div className="w-44 max-w-full"><AmanSignature paused={paused} /></div>}</ReplayDemo>,
    },
    {
      id: "sponsor",
      category: "Controls",
      description: "Rotating announcements with a Step Player.",
      source: "advertisement.tsx",
      explanation: "The active step fills over the rotation interval, then advances to the next sponsor. Hover, focus, and the pause button stop autoplay. Select a step to jump directly to its sponsor.",
      usage: 'import { Advertisement } from "@/components/advertisement";\n\n<Advertisement\n  ads={[\n    {\n      id: "zappa",\n      name: "Zappa",\n      href: "/projects/zappa",\n      logoUrl: "",\n      description: "Privacy-first web analytics.",\n    },\n  ]}\n  interval={9000}\n/>',
      preview: <Advertisement ads={sponsorAds} label="Example sponsors" className="max-w-sm" />,
    },
    {
      id: "avatar-status",
      size: "compact",
      category: "Controls",
      description: "A compact badge that reveals the current status.",
      source: "profile-status.tsx",
      explanation: "The status prop selects the badge icon and label. Opening the badge reveals that label in a keyboard-accessible popover, and the hidden status removes the badge.",
      usage: 'import Image from "next/image";\nimport { ProfileStatusBadge } from "@/components/profile-status";\n\n<div className="relative size-20">\n  <Image src="/aman-avatar.webp" alt="" fill sizes="80px"\n    className="rounded-full object-cover" />\n  <ProfileStatusBadge status="online" />\n</div>',
      preview: <StatusDemo avatarSrc={avatarSrc} />,
    },
    {
      id: "trend-card",
      size: "wide",
      category: "Controls",
      description: "Drag the chart marker or select a day to see its value.",
      source: "dashboard-cards.tsx",
      usage: 'import { TrendCard } from "@/components/dashboard-cards";\n\n<TrendCard title="Daily visits" points={[{ label: "Mon", value: 420 }, { label: "Tue", value: 560 }]} />',
      explanation: "Drag the marker horizontally, tap the plot, or choose a day to update the readout. With the plot focused, use the arrow keys, Home, or End.",
      preview: <ReplayDemo>{(paused) => <TrendCard paused={paused} className="max-w-lg" title="Daily visits" points={sampleTrend} />}</ReplayDemo>,
    },
    {
      id: "revenue-summary",
      size: "compact",
      category: "Layout",
      description: "A headline amount and a directional change badge.",
      source: "dashboard-cards.tsx",
      usage: 'import { RevenueSummary } from "@/components/dashboard-cards";\n\n<RevenueSummary amount="$2,332" change={12} />',
      explanation: "The sign determines the badge label. The badge spells out the direction so the meaning is clear in grayscale.",
      preview: <div className="grid w-full max-w-sm gap-2"><RevenueSummary amount="$2,332" change={12} /><RevenueSummary amount="$1,772" change={-24} /></div>,
    },
    {
      id: "animated-handwriting",
      size: "compact",
      category: "Motion",
      description: "The handwritten note and arrow reveal in sequence.",
      source: "animated-handwriting.tsx",
      explanation: "Each line reveals from left to right with a short delay, then the arrow draws. Replay restarts the sequence. Reduced-motion mode shows the finished note.",
      usage: 'import { AnimatedHandwriting } from "@/components/animated-handwriting";\n\n<AnimatedHandwriting lines={["A peek under", "the hood"]} />',
      preview: <ReplayDemo>{(paused) => <AnimatedHandwriting paused={paused} lines={["A peek under", "the hood"]} />}</ReplayDemo>,
    },
    {
      id: "site-brand-mark",
      category: "Branding",
      description: "The folded-metal A used in the navbar and mobile dock.",
      source: "site-brand-mark.tsx",
      explanation: "The auto theme switches between two preloaded navigation images using Tailwind’s dark variant. Set theme explicitly to display one finish, and use the 192 px assets for a larger preview.",
      usage: 'import { SiteBrandMark } from "@/components/site-brand-mark";\n\n<SiteBrandMark />\n<SiteBrandMark theme="light" size={192} className="size-32" />',
      designPrompt: [
        "Design a square app icon for amansagar.in around a custom uppercase A made from folded satin metal. Build the silhouette with a tall rising ribbon, a shorter folded middle stroke and a low, rounded foot. Use precise bevels, curved fold undersides and soft highlights from the upper left. Center it on a rounded-square tile with a fine metallic rim.",
        "Render two versions with identical geometry, framing and lighting. For light mode, pair a pearl-white ceramic tile with a graphite ribbon. For dark mode, pair a near-black graphite tile with a silver ribbon. Keep the finishes monochrome and the silhouette legible at favicon sizes.",
        "Export each version as a square PNG with true transparency outside the tile. Show one icon per image, straight on, with even padding and no wordmark or background.",
      ].join("\n\n"),
      preview: (
        <div className="grid w-full max-w-80 grid-cols-2 gap-2 px-2">
          {(["light", "dark"] as const).map((theme) => (
            <figure key={theme} className="grid min-w-0 justify-items-center gap-3 rounded-lg border bg-background p-3">
              <SiteBrandMark theme={theme} size={192} className="size-auto aspect-square w-full max-w-28" />
              <figcaption className="text-center text-xs text-muted-foreground">{theme === "light" ? "Light mode" : "Dark mode"}</figcaption>
            </figure>
          ))}
        </div>
      ),
    },
    {
      id: "bio-button",
      size: "compact",
      category: "Controls",
      description: "Opens a compact profile card with a portrait and an About section.",
      source: "bio-button.tsx",
      usage: 'import { BioButton } from "@/components/bio-button";\n\n<BioButton name="Aman Sagar" tagline="Building software, shipping products." avatarSrc="/aman-avatar.webp">\n  <p>I build software for AI systems and developer tools.</p>\n</BioButton>',
      explanation: "The button opens a native dialog. Visitors can dismiss it with the close icon, Escape, or a click outside the card.",
      preview: <BioButton name={name} tagline={tagline} avatarSrc={avatarSrc}>{bio && <p>{bio}</p>}</BioButton>,
    },
    {
      id: "insights-card",
      category: "Controls",
      description: "Select a logo or monogram to read its insight.",
      source: "insights-card.tsx",
      explanation: "Each button updates the active insight and the link in the top corner. The selected button is announced to assistive technology, and the content update is read politely.",
      usage: `import { InsightsCard } from "@/components/insights-card";\n\n<InsightsCard title="Portfolio Insights" items={${JSON.stringify(portfolioInsights, null, 2)}} />`,
      preview: <InsightsCard title="Portfolio Insights" items={portfolioInsights} />,
    },
    {
      id: "partner-rewards",
      category: "Layout",
      description: "A compact grid of partners and their rewards.",
      source: "dashboard-cards.tsx",
      usage: 'import { PartnerRewards } from "@/components/dashboard-cards";\n\n<PartnerRewards partners={[{ name: "Atlas", mark: "A", reward: "1.5% cashback" }]} />',
      explanation: "The grid adds columns as the card gets wider. Each partner has a mark, display name, and reward label.",
      preview: <PartnerRewards partners={sampleRewards} />,
    },
    {
      id: "balance-card",
      size: "compact",
      category: "Layout",
      description: "A balance with a masked card number and expiry.",
      source: "dashboard-cards.tsx",
      usage: 'import { BalanceCard } from "@/components/dashboard-cards";\n\n<BalanceCard title="Sample debit card" amount="$22,428.26" lastFour="9090" expires="04/29" />',
      explanation: "The caller supplies a formatted balance and the last four digits. The high-contrast surface switches with the site theme.",
      preview: <BalanceCard title="Sample debit card" amount="$22,428.26" lastFour="9090" expires="04/29" />,
    },
    {
      id: "quick-links",
      size: "compact",
      category: "Controls",
      description: "Icon tiles for common destinations.",
      source: "dashboard-cards.tsx",
      usage: 'import { QuickLinks } from "@/components/dashboard-cards";\n\n<QuickLinks items={[{ label: "Projects", href: "/projects", icon: "↗" }]} />',
      explanation: "Each tile is a regular link with visible text and a decorative icon. The preview links to pages on this portfolio.",
      preview: <QuickLinks items={[
        { label: "Projects", href: "/projects", icon: <LayoutGrid className="size-5" /> },
        { label: "Blog", href: "/writing", icon: <BookOpen className="size-5" /> },
        { label: "Contact", href: "/contact", icon: <FileText className="size-5" /> },
      ]} />,
    },
    {
      id: "payment-template",
      category: "Layout",
      description: "A recurring payment summary with a compact member list.",
      source: "dashboard-cards.tsx",
      usage: 'import { PaymentTemplate } from "@/components/dashboard-cards";\n\n<PaymentTemplate name="Team subscriptions" description="Monthly software renewals" amount="$486.32" members={["Maya Chen", "Alex Reed"]} />',
      explanation: "The first three members appear as initials with accessible names. An overflow count indicates additional members. An optional link opens the template.",
      preview: <PaymentTemplate name="Team subscriptions" description="Monthly software renewals" amount="$486.32" members={["Maya Chen", "Alex Reed", "Sam Rivera", "Robin Lee", "Jordan Park"]} />,
    },
    {
      id: "skill-spotlight",
      category: "Controls",
      description: "Highlight a discipline and reveal its tools.",
      source: "feature-cards.tsx",
      usage: 'import { SkillSpotlight } from "@/components/feature-cards";\n\n<SkillSpotlight skills={[{ name: "Frontend", tools: ["React", "TypeScript"] }]} />',
      explanation: "Selecting a discipline highlights it and reveals the associated tool tags.",
      preview: <SkillSpotlight skills={[
        { name: "Frontend", tools: ["React", "TypeScript", "Tailwind CSS"] },
        { name: "Backend", tools: ["Node.js", "PostgreSQL", "Redis"] },
        { name: "AI", tools: ["Python", "Retrieval", "Evaluation"] },
      ]} />,
    },
    {
      id: "connection-hub",
      category: "Controls",
      description: "Select a node to highlight its connection and read its role.",
      source: "feature-cards.tsx",
      usage: 'import { ConnectionHub } from "@/components/feature-cards";\n\n<ConnectionHub hub="Product team" nodes={[{ label: "Design", initials: "DE", detail: "Prototypes the workflow." }]} />',
      explanation: "Nodes are split across two branches. Selecting one highlights its connector and updates the description.",
      preview: <ConnectionHub hub="Product team" nodes={[
        { label: "Design", initials: "DE", detail: "Prototypes the workflow." },
        { label: "Engineering", initials: "EN", detail: "Builds and integrates the product." },
        { label: "Research", initials: "RE", detail: "Tests assumptions with users." },
        { label: "Quality", initials: "QA", detail: "Checks releases against acceptance criteria." },
      ]} />,
    },
    {
      id: "workflow-stepper",
      category: "Controls",
      description: "Explore the stages of a workflow.",
      source: "feature-cards.tsx",
      usage: 'import { WorkflowStepper } from "@/components/feature-cards";\n\n<WorkflowStepper steps={[{ label: "Review", detail: "Confirm the requirements." }]} />',
      explanation: "Each step selects a stage, updates the description, and announces the current step to assistive technology.",
      preview: <WorkflowStepper steps={[
        { label: "Share the brief", detail: "Describe the project and the role you’re hiring for." },
        { label: "Review the shortlist", detail: "Compare relevant experience and work samples." },
        { label: "Meet the candidates", detail: "Discuss the project and agree on next steps." },
      ]} />,
    },
    {
      id: "halo-link",
      size: "compact",
      category: "Layout",
      description: "A call to action with concentric rings and an arrow.",
      source: "feature-cards.tsx",
      usage: 'import { HaloLink } from "@/components/feature-cards";\n\n<HaloLink href="/contact" label="Get in touch" />',
      explanation: "This is a regular link. Its shadow ring responds to hover, and the focus outline makes it easy to find with the keyboard.",
      preview: <HaloLink href="/contact" label="Get in touch" description="Have a project in mind? Tell me what you’re building." />,
    },
    {
      id: "route-card",
      category: "Motion",
      description: "Choose a marker and replay a sample trip.",
      source: "route-card.tsx",
      usage: `import { RouteCard } from "@/components/route-card";\n\n<RouteCard {...${JSON.stringify(sampleRoute, null, 2)}} />`,
      explanation: "Choose one of twelve matching SVG markers or pass custom artwork with customMarker. Changing the marker replays the trip. Every marker turns with the road, and reduced motion places it at the destination.",
      preview: <RouteCard {...sampleRoute} />,
      size: "wide",
    },
    {
      id: "ai-orb",
      category: "Motion",
      description: "Animated canvas orb with idle, listening and speaking states.",
      source: "ai-orb.tsx",
      usage: 'import { AIOrb } from "@/components/ai-orb";\n\n<AIOrb state="listening" palette="violet" />\n<AIOrb state="speaking" audioLevel={0.6} />',
      explanation: "Pass audioLevel from 0 to 1 to sync the speaking waveform with your audio. Without it, Speaking simulates a signal.",
      preview: <OrbDemo />,
    },
    {
      id: "topography-background",
      category: "Motion",
      description: "Contour lines and fine grain light up around the pointer.",
      source: "topography-background.tsx",
      usage: 'import { TopographyBackground } from "@/components/topography-background";\n\n<section className="relative isolate min-h-64">\n  <TopographyBackground />\n  <h2>Projects</h2>\n</section>',
      explanation: "Mount inside a positioned container. Pass viewport to keep the background visible as the page scrolls. Touch and reduced-motion settings use the static terrain.",
      preview: <div className="relative isolate h-64 w-full overflow-hidden rounded-xl bg-background"><TopographyBackground /></div>,
      size: "wide",
    },
    {
      id: "view-transition-loader",
      category: "Motion",
      description: "A reversible transition between human and machine views.",
      source: "view-transition-loader.tsx",
      usage: 'import { ViewTransitionLoader } from "@/components/view-transition-loader";\n\n<ViewTransitionLoader direction={direction} replay={replayCount} inline />',
      explanation: "Use either direction. Increment replay to restart the inline animation. Set inline for a preview or mount the loader during a view switch to show a full-screen overlay. Reduced motion uses a static frame.",
      preview: <ViewTransitionDemo />,
    },
    {
      id: "code-block-command",
      category: "Controls",
      description: "Switch package managers and copy the selected command.",
      source: "ui/code-block-command.tsx",
      usage: `import { CodeBlockCommand } from "@/components/code-block-command";\n\n<CodeBlockCommand commands={${JSON.stringify(commandDemo, null, 2)}} />`,
      explanation: "Pass one command per package manager. The tabs support keyboard navigation and the copy button copies the active command.",
      preview: <div className="w-full max-w-xl"><CodeBlockCommand commands={commandDemo} /></div>,
      size: "wide",
    },
    {
      id: "portfolio-banner",
      category: "Layout",
      description: "A layered banner with an overlapping portrait and an expandable profile.",
      source: "portfolio-banner.tsx",
      explanation: "The compact banner uses the homepage profile settings. The avatar overlaps the banner edge, and the Bio button opens the profile card.",
      usage: 'import { PortfolioBanner } from "@/components/portfolio-banner";\n\n<PortfolioBanner\n  name="Aman Sagar"\n  tagline="Building software, shipping products."\n  avatarSrc="/aman-avatar.webp"\n  siteLabel="amansagar.in"\n  status="online"\n  showIllustration={false}\n  interactive\n  profileTrigger="bio"\n>\n  <p>I build software for AI systems and developer tools.</p>\n</PortfolioBanner>',
      preview: (
        <PortfolioBanner
          className="w-full"
          name={name}
          tagline={tagline}
          avatarSrc={avatarSrc}
          siteLabel={siteLabel}
          status={status}
          showIllustration={false}
          interactive
          profileTrigger="bio"
          headingAs="h3"
        >
          {bio && <p>{bio}</p>}
        </PortfolioBanner>
      ),
      flushPreview: true,
      size: "full",
    },
  ];

  const byId = new Map(demos.map((demo) => [demo.id, demo]));
  const hidden = new Set(showcaseSettings?.hidden);
  if (detailId) {
    const demo = byId.get(detailId);
    if (!demo || hidden.has(detailId)) return null;

    return (
      <ComponentDetails
        title={componentTitles[detailId]}
        description={demo.description}
        sourceUrl={`${sourceRoot}/${demo.source}`}
        preview={<PreviewStage demo={demo} expanded />}
        designPrompt={demo.designPrompt}
        documentation={
          <ComponentDocumentation
            title={componentTitles[detailId]}
            sourceFile={demo.source}
            usage={demo.usage}
            explanation={demo.explanation}
            accessibility={componentAccessibility[detailId]}
            api={componentApi[detailId]}
          />
        }
      />
    );
  }

  const visibleDemos = componentOrder(view, showcaseSettings)
    .flatMap((id) => {
      const demo = byId.get(id);
      return demo && !hidden.has(id) && (category === "All" || demo.category === category) ? [demo] : [];
    })
    .map((demo) => ({
      ...demo,
      badge: componentBadgeFor(demo.id, showcaseSettings),
    }));

  return (
    <div className="components-gallery page-shell px-4 pb-12 sm:px-6" data-view={view}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 sm:mb-6">
        <div role="group" aria-label="Filter components" className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border bg-muted/50 p-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className="min-h-9 cursor-pointer rounded-full px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3"
            >
              {item}
            </button>
          ))}
        </div>
        <ViewToggle value={view} onChange={setView} label="Gallery view" gridLabel="Showcase view" />
      </div>
      {!visibleDemos.length ? (
        <p className="py-8 text-sm text-muted-foreground">No components to show.</p>
      ) : view === "list" ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {visibleDemos.map((demo) => <ShowcaseCard key={demo.id} demo={demo} list />)}
        </ul>
      ) : (
        <div className={styles.showcase}>
          {visibleDemos.map((demo) => <ShowcaseCard key={demo.id} demo={demo} />)}
        </div>
      )}
    </div>
  );
}
