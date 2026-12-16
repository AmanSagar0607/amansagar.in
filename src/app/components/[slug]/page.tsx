import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentGallery } from "@/components/component-gallery";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { componentTitles, type ShowcaseComponentId } from "@/lib/component-showcase";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { SITE_URL } from "@/lib/site-url";

type ComponentPageProps = { params: Promise<{ slug: string }> };

async function getComponent({ params }: ComponentPageProps) {
  const { slug } = await params;
  if (!Object.hasOwn(componentTitles, slug)) notFound();

  const id = slug as ShowcaseComponentId;
  const path = "/components/" + id;
  const settings = await getPublicSiteSettings();
  if (!isPagePathVisible(path, settings.hiddenPages) || settings.componentShowcase?.hidden.includes(id)) {
    notFound();
  }

  return { id, path, settings };
}

export async function generateMetadata(props: ComponentPageProps): Promise<Metadata> {
  const { id, path } = await getComponent(props);
  const title = componentTitles[id];
  return {
    title,
    description: "Explore the " + title + " interactive preview and React code.",
    alternates: { canonical: path },
  };
}

export default async function ComponentPage(props: ComponentPageProps) {
  const { id, settings } = await getComponent(props);

  return (
    <ComponentGallery
      detailId={id}
      name={settings.siteTitle}
      avatarSrc={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp"}
      tagline={settings.profileTagline ?? defaultSiteSettings.profileTagline ?? ""}
      status={settings.profileStatus}
      siteLabel={new URL(SITE_URL).hostname.replace(/^www\./, "")}
      bio={settings.profileBio ?? defaultSiteSettings.profileBio}
      showcaseSettings={settings.componentShowcase}
    />
  );
}
