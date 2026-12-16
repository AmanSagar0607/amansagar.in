import { contentModifiedDate } from "@/lib/content-dates";
import { SITE_URL } from "@/lib/site-url";
import type { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/public-projects";
import { getPublicPosts } from "@/lib/public-posts";
import { getPublicActivities, getPublicTracks } from '@/lib/public-journey';
import { getPublicPages } from "@/lib/public-pages";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { getPublicApps } from "@/lib/public-apps";
import { getPublicSkills } from "@/lib/public-skills";
import { isPagePathVisible } from "@/lib/public-page-visibility";

const siteUrl = SITE_URL;
export const dynamic = "force-dynamic";

type SitemapPost = {
  slug: string;
  frontmatter: {
    date?: string;
    updatedAt?: string;
  };
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getPublicSiteSettings();
  const staticRoutes = ["", "/about", "/projects", "/apps", "/components", "/designs", "/designs/landing-pages", "/designs/motion", "/writing", "/skills", "/contact", "/journey", "/achievements"].filter((route) => isPagePathVisible(route || "/", settings.hiddenPages)).map(
    (route) => ({
      url: `${siteUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })
  );

  const projectRoutes = (await getPublicProjects()).map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
    lastModified: contentModifiedDate(project.date, project.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const posts = (await getPublicPosts()) as unknown as SitemapPost[];
  const postRoutes = posts.map((post) => ({
    url: `${siteUrl}/writing/${post.slug}`,
    lastModified: contentModifiedDate(post.frontmatter.date, post.frontmatter.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const activities = await getPublicActivities();
  const activityRoutes = isPagePathVisible("/journey", settings.hiddenPages) ? activities.filter(a => !a.blogSlug && a.content.trim().split(/\s+/).length >= 80).map(a => ({ url: `${siteUrl}/journey/activity/${a.slug}`, lastModified: new Date(a.updatedAt), changeFrequency: 'monthly' as const, priority: 0.7 })) : [];
  const trackRoutes = isPagePathVisible("/journey", settings.hiddenPages) ? (await getPublicTracks()).filter(t => activities.some(a => a.trackSlugs.includes(t.slug))).map(t => ({ url: `${siteUrl}/journey/${t.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })) : [];
  const customPageRoutes = (await getPublicPages()).filter((page) => isPagePathVisible(`/${page.slug}`, settings.hiddenPages)).map((page) => ({
    url: `${siteUrl}/${page.slug}`,
    lastModified: new Date(page.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  const apps = isPagePathVisible("/apps", settings.hiddenPages) ? await getPublicApps() : [];
  const appRoutes = apps.flatMap((app) => [
    { url: `${siteUrl}/apps/${app.slug}`, lastModified: new Date(app.updatedAt), changeFrequency: "monthly" as const, priority: app.featured ? 0.8 : 0.7 },
    ...app.pages.map((page) => ({ url: `${siteUrl}/apps/${app.slug}/${page.slug}`, lastModified: new Date(page.updatedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
  ]);
  const skillRoutes = (await getPublicSkills()).map(({ slug }) => ({
    url: `${siteUrl}/skills/${slug}`,
    changeFrequency: "monthly" as const,
  }));
  return [...staticRoutes, ...projectRoutes, ...postRoutes, ...skillRoutes, ...activityRoutes, ...trackRoutes, ...customPageRoutes, ...appRoutes]
    .filter(({ url }) => {
      const path = new URL(url).pathname;
      return !/^\/(?:admin|api)(?:\/|$)/i.test(path) && isPagePathVisible(path, settings.hiddenPages);
    });
}
