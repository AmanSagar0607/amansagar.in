import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComponentGallery } from "@/components/component-gallery";
import { PageHeader } from "@/components/page-header";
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
        <PageHeader title="components." description={description} illustration="components" />
        <div className="px-4 pb-5 sm:px-6">
          <Link href="/components/ui-sounds" className="inline-block rounded-lg border bg-background px-3 py-2 text-sm hover:bg-muted">
            Browse 224 UI sound effects
          </Link>
        </div>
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
