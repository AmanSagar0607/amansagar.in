"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Advertisement } from "@/components/advertisement";
import { BioButton } from "@/components/bio-button";
import { commandDemo, portfolioInsights, regionMetrics, sampleRewards, sampleRoute, sampleTrend, sponsorAds } from "@/components/component-samples";
import { BalanceCard, PartnerRewards, PaymentTemplate, QuickLinks, RevenueSummary, TrendCard } from "@/components/dashboard-cards";
import { ConnectionHub, HaloLink, SkillSpotlight, WorkflowStepper } from "@/components/feature-cards";
import { BookOpen, FileText, LayoutGrid } from "@/components/icons";
import { InsightsCard } from "@/components/insights-card";
import { AllocationChart, ScoreGauge } from "@/components/metric-cards";
import { PortfolioBanner } from "@/components/portfolio-banner";
import { ProfileStatusBadge } from "@/components/profile-status";
import { RouteCard } from "@/components/route-card";
import { SiteBrandMark } from "@/components/site-brand-mark";
import { TopographyBackground } from "@/components/topography-background";
import { CodeBlockCommand } from "@/components/ui/code-block-command";
import type { ThumbnailId } from "@/lib/component-thumbnails";

const avatar = "/aman-avatar.webp";
const tagline = "Building software, shipping products.";

/** The component on its own, without the gallery's controls. */
const thumbnails: Record<ThumbnailId, () => ReactNode> = {
  "allocation-chart": () => <AllocationChart className="max-w-none" items={regionMetrics} />,
  "score-gauge": () => <ScoreGauge value={72} onValueChange={() => {}} />,
  "sponsor": () => <Advertisement ads={sponsorAds} label="Example sponsors" className="max-w-none" />,
  "avatar-status": () => <div className="relative mx-auto size-24 rounded-full border-2 border-background bg-muted">
    <Image src={avatar} alt="" fill unoptimized sizes="96px" className="rounded-full object-cover" /><ProfileStatusBadge status="online" /></div>,
  "trend-card": () => <TrendCard title="Daily visits" points={sampleTrend} />,
  "revenue-summary": () => <div className="grid gap-2"><RevenueSummary amount="$2,332" change={12} /><RevenueSummary amount="$1,772" change={-24} /></div>,
  "site-brand-mark": () => <div className="flex justify-center gap-6">{(["light", "dark"] as const).map((theme) => <SiteBrandMark key={theme} theme={theme} size={192} className="size-28" />)}</div>,
  "bio-button": () => <div className="flex justify-center"><BioButton name="Aman Sagar" tagline={tagline} avatarSrc={avatar} /></div>,
  "insights-card": () => <InsightsCard title="Portfolio Insights" items={portfolioInsights} />,
  "partner-rewards": () => <PartnerRewards partners={sampleRewards} />,
  "balance-card": () => <BalanceCard title="Sample debit card" amount="$22,428.26" lastFour="9090" expires="04/29" />,
  "quick-links": () => <QuickLinks items={[
    { label: "Projects", href: "/projects", icon: <LayoutGrid className="size-5" /> },
    { label: "Blog", href: "/writing", icon: <BookOpen className="size-5" /> },
    { label: "Contact", href: "/contact", icon: <FileText className="size-5" /> },
  ]} />,
  "payment-template": () => <PaymentTemplate name="Team subscriptions" description="Monthly software renewals" amount="$486.32" members={["Maya Chen", "Alex Reed", "Sam Rivera", "Robin Lee"]} />,
  "skill-spotlight": () => <SkillSpotlight skills={[
    { name: "Frontend", tools: ["React", "TypeScript", "Tailwind CSS"] },
    { name: "Backend", tools: ["Node.js", "PostgreSQL", "Redis"] },
    { name: "AI", tools: ["Python", "Retrieval", "Evaluation"] },
  ]} />,
  "connection-hub": () => <ConnectionHub hub="Product team" nodes={[
    { label: "Design", initials: "DE", detail: "Prototypes the workflow." },
    { label: "Engineering", initials: "EN", detail: "Builds and integrates the product." },
    { label: "Research", initials: "RE", detail: "Tests assumptions with users." },
    { label: "Quality", initials: "QA", detail: "Checks releases against acceptance criteria." },
  ]} />,
  "workflow-stepper": () => <WorkflowStepper steps={[
    { label: "Share the brief", detail: "Describe the project and the role you’re hiring for." },
    { label: "Review the shortlist", detail: "Compare relevant experience and work samples." },
    { label: "Meet the candidates", detail: "Discuss the project and agree on next steps." },
  ]} />,
  "halo-link": () => <HaloLink href="/contact" label="Get in touch" description="Have a project in mind? Tell me what you’re building." />,
  "route-card": () => <RouteCard {...sampleRoute} />,
  "topography-background": () => <div className="relative isolate h-64 w-full overflow-hidden rounded-xl bg-background"><TopographyBackground /></div>,
  "code-block-command": () => <CodeBlockCommand commands={commandDemo} />,
  "portfolio-banner": () => <PortfolioBanner className="w-full" name="Aman Sagar" tagline={tagline} avatarSrc={avatar} siteLabel="amansagar.in" status="online" showIllustration={false} headingAs="h3" />,
};

export default function ComponentThumbnail({ id }: { id: ThumbnailId }) {
  return thumbnails[id]();
}
