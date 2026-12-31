import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignCategoryCard } from "@/components/design-category-card";
import { FolderOpen, LayoutDashboard, LayoutGrid, Play } from "@/components/icons";
import { getPublicProjects } from "@/lib/public-projects";
import { PageHeader } from "@/components/page-header";
import { getDesignItems } from "@/lib/design-collections";
import { getPublicApps } from "@/lib/public-apps";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { getPublicSiteSettings } from "@/lib/public-site-settings";

const description = "Interface work across projects, components, landing pages, apps, and motion.";

export const metadata: Metadata = {
  title: "Designs",
  description,
  alternates: { canonical: "/designs" },
};

export default async function DesignsPage() {
  const settings = await getPublicSiteSettings();
  const visible = (path: string) => isPagePathVisible(path, settings.hiddenPages);
  if (!visible("/designs")) notFound();

  const [landing, motion, apps, projects] = await Promise.all([getDesignItems("landing-pages"), getDesignItems("motion"), visible("/apps") ? getPublicApps() : [], visible("/projects") ? getPublicProjects() : []]);
  const app = apps.find((entry) => visible(`/apps/${entry.slug}`) && entry.coverImage);
  const project = projects.find(entry => visible(`/projects/${entry.slug}`));
  const categories = [
    { href: "/designs/projects", title: "Projects", description: "Software, AI tools, and product systems I’ve built.", preview: project?.title ?? "Selected projects", icon: FolderOpen, variant: "projects", image: project?.src || undefined },
    { href: "/components", title: "Components", description: "Reusable UI with live previews and code.", preview: "UI components", icon: LayoutGrid, variant: "components" },
    { href: "/designs/landing-pages", title: "Landing Pages", description: "Web layouts for products, services, and launches.", preview: landing[0]?.title ?? "Landing page studies", icon: LayoutDashboard, variant: "landing", image: landing.find((item) => item.image)?.image },
    { href: "/apps", title: "Apps", description: "Products and tools you can explore in detail.", preview: app?.title ?? "App and product catalog", icon: LayoutDashboard, variant: "apps", image: app?.coverImage || undefined },
    { href: "/designs/motion", title: "Motion", description: "Animated transitions and interactive experiments.", preview: motion[0]?.title ?? "Motion experiments", icon: Play, variant: "motion" },
  ] as const;
  const visibleCategories = categories.filter(({ href }) => visible(href) && (href !== "/designs/projects" || visible("/projects")));

  return (
    <main className="page-shell">
      <section className="page-section">
        <PageHeader wide title="design." description={description} illustration="components" />
        {visibleCategories.length ? (
          <ul className="studio-cards grid gap-4 px-4 pt-2 pb-6 sm:grid-cols-2 sm:px-6" aria-label="Design categories">
            {visibleCategories.map(({ icon: Icon, ...category }) => (
              <li key={category.href} className="min-w-0">
                <DesignCategoryCard
                  {...category}
                  count={category.variant === "landing" ? landing.length : category.variant === "motion" ? motion.length : undefined}
                  icon={<Icon className="size-4" />}
                />
              </li>
            ))}
          </ul>
        ) : <p className="px-4 py-6 text-sm text-muted-foreground sm:px-6">No design collections are available.</p>}
      </section>
    </main>
  );
}
