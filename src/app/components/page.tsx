import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComponentGallery } from "@/components/component-gallery";
import { PortfolioIllustration } from "@/components/portfolio-illustration";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { SITE_URL } from "@/lib/site-url";

const description = "Live previews and code examples for the micro-interactions and components built for this portfolio.";

export const metadata: Metadata = {
  title: "Components",
  description,
  alternates: { canonical: "/components" },
};

export default async function ComponentsPage() {
  const settings = await getPublicSiteSettings();
  if (!isPagePathVisible("/components", settings.hiddenPages)) notFound();

  return (
    <main className="components-page">
      <div className="page-shell">
        <header className="page-header-illustrated relative isolate grid gap-4 overflow-hidden px-4 pt-8 pb-6 sm:px-6 sm:pt-12 sm:pb-8">
          <div className="min-w-0">
            <h1 className="text-4xl leading-none font-semibold tracking-tight sm:text-5xl">Components</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
            <Link href="/components/ui-sounds" className="mt-4 inline-block rounded-lg border bg-background px-3 py-2 text-sm hover:bg-muted">
              Browse 224 UI sound effects
            </Link>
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
        showcaseSettings={settings.componentShowcase}
      />
    </main>
  );
}
