import "server-only";
import { componentTitles, type ShowcaseComponentId } from "@/lib/component-showcase";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { getPublicProjects } from "@/lib/public-projects";
import { getPublicSiteSettings } from "@/lib/public-site-settings";

const landingPages = new Set(["sell-better", "mansio-property", "proviz-school-ai", "tool-hunt", "iphone-x"]);
const motionDemos: ShowcaseComponentId[] = ["ai-orb", "animated-handwriting", "view-transition-loader", "signature"];

export const designCollections = {
  "landing-pages": { title: "Landing Pages", description: "Web layouts for products, services, and launches." },
  motion: { title: "Motion", description: "Interactive experiments in state changes, transitions, and drawing." },
} as const;

export type DesignCollection = keyof typeof designCollections;

export type DesignItem = {
  title: string;
  href: string;
  description?: string;
  image?: string;
  motion?: ShowcaseComponentId;
};

export async function getDesignItems(collection: DesignCollection): Promise<DesignItem[]> {
  const settings = await getPublicSiteSettings();
  const visible = (path: string) => isPagePathVisible(path, settings.hiddenPages);
  if (collection === "landing-pages") {
    return (await getPublicProjects())
      .filter((project) => project.slug && landingPages.has(project.slug) && visible(`/projects/${project.slug}`))
      .map((project) => ({ title: project.title, href: `/projects/${project.slug}`, description: project.description, image: project.src || undefined }));
  }
  return motionDemos
    .filter((id) => visible(`/components/${id}`) && !settings.componentShowcase?.hidden.includes(id))
    .map((id) => ({ title: componentTitles[id], href: `/components/${id}`, motion: id }));
}
