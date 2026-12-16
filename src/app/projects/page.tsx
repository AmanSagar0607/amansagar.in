import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { PortfolioProjectGrid } from "@/components/portfolio-project-grid";
import { TopographyBackground } from "@/components/topography-background";
import { getPublicProjects } from "@/lib/public-projects";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected projects that show how I build software, AI tools, and product systems.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    title: "Projects | Aman Sagar",
    description: "Selected projects led by Context-OS, agent memory, retrieval systems, and product engineering work.",
    url: "/projects",
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects | Aman Sagar",
    description: "Selected projects led by Context-OS, agent memory, retrieval systems, and product engineering work.",
    images: ["/opengraph-image"],
  },
};

export default async function ProjectsPage() {
  if (!(await isPublicPageVisible("/projects"))) notFound();
  const projects = await getPublicProjects();

  return (
    <div className="relative isolate">
      <TopographyBackground viewport />
      <main className="page-shell" style={{ background: "transparent" }}>
        <section className="page-section">
          <PageHeader
            illustration="projects"
            title="projects."
            description="Software, AI tools, and product systems I’ve built."
          />
          <PortfolioProjectGrid projects={projects} featuredCount={projects.length} listing />
        </section>
      </main>
    </div>
  );
}
