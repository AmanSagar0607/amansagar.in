import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentGallery } from "@/components/component-gallery";
import { PortfolioIllustration } from "@/components/portfolio-illustration";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { SITE_URL } from "@/lib/site-url";

const description = "Live previews and code examples for the micro-interactions and components built for this portfolio.";
const sourceFiles = ["aman-signature.tsx", "advertisement.tsx", "profile-status.tsx", "animated-handwriting.tsx", "portfolio-banner.tsx", "site-brand-mark.tsx", "insights-card.tsx", "bio-button.tsx", "metric-cards.tsx", "dashboard-cards.tsx", "feature-cards.tsx", "route-card.tsx", "ai-orb.tsx"] as const;

export const metadata: Metadata = {
  title: "Components",
  description,
  alternates: { canonical: "/components" },
};

export default async function ComponentsPage() {
  const settings = await getPublicSiteSettings();
  if (!isPagePathVisible("/components", settings.hiddenPages)) notFound();

  const sources = Object.fromEntries(await Promise.all(sourceFiles.map(async (file) => {
    const source = await readFile(join(process.cwd(), "src", "components", file), "utf8").catch(() => null);
    return [file, source] as const;
  })));

  return (
    <main className="components-page pb-12">
      <div className="page-shell">
        <header className="page-header-illustrated screen-line-bottom relative isolate grid gap-4 overflow-hidden px-4 pt-12 pb-10 sm:px-6 sm:pt-16">
          <div className="min-w-0">
            <h1 className="text-4xl leading-none font-semibold tracking-tight sm:text-5xl">Components</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
          </div>
          <PortfolioIllustration placement="header" variant="components" />
        </header>
      </div>
      <ComponentGallery
        name={settings.siteTitle}
        avatarSrc={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp"}
        tagline={settings.profileTagline ?? defaultSiteSettings.profileTagline ?? ""}
        status={settings.profileStatus}
        siteLabel={new URL(SITE_URL).hostname.replace(/^www\./, "")}
        bio={settings.profileBio ?? defaultSiteSettings.profileBio}
        sources={sources}
        showcaseSettings={settings.componentShowcase}
      />
    </main>
  );
}
