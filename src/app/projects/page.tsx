import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import Image from "next/image";
import { WorkList } from "@/components/studio/work-list";
import { ProjectRows } from "@/components/studio/project-rows";
import { getStudioContent, projectIcons } from "@/lib/studio-content";
import { placements } from "@/lib/studio-curation";
import { projectData } from "@/lib/project-agent-data";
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
    description: "Selected projects led by TrueMemory, agent memory, retrieval systems, and product engineering work.",
    url: "/projects",
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects | Aman Sagar",
    description: "Selected projects led by TrueMemory, agent memory, retrieval systems, and product engineering work.",
    images: ["/opengraph-image"],
  },
};

export default async function ProjectsPage() {
  if (!(await isPublicPageVisible("/projects"))) notFound();
  const [all, { archive, products }] = await Promise.all([getPublicProjects(), getStudioContent()]);
  // Curated projects are the current work; the rest wait in the archive, as on the home page.
  const projects = all.filter((project) => placements[project.slug ?? ""]);

  const films = new Map(products.flatMap(({ id, video, poster, width, height }) => (video && poster ? [[id, { src: video, poster, ratio: width && height ? width / height : undefined }] as const] : [])));

  return (
      <main className="page-shell">
        <section className="page-section">
          <PageHeader
            illustration="projects"
            wide
            title="product."
            description="Software, AI tools, and product systems I’ve built."
          />
          <div className="px-4 pb-6 sm:px-6">
            <WorkList icon="products" heading={`${projects.length} ${projects.length === 1 ? "project" : "projects"}`} label="Projects" action="open-project" schema="Project"
              items={projects.map((project) => ({
                film: films.get(`project-${project.slug}`),
                id: project.slug ?? project.title, title: project.title, text: project.description,
                href: project.slug ? `/projects/${project.slug}` : project.link,
                visit: project.link || undefined,
                agent: projectData(project),
                // eslint-disable-next-line @next/next/no-img-element -- Small local marks.
                mark: projectIcons[project.slug ?? ""] ? <img src={projectIcons[project.slug ?? ""]} alt="" width="42" height="42" /> : project.title[0],
                tags: project.technologies.map(({ name }) => name),
                meta: project.date ? [String(new Date(project.date).getUTCFullYear())] : undefined,
                art: project.src ? <Image src={project.src} alt="" fill sizes="(min-width: 640px) 600px, 92vw" /> : null,
              }))} />
            {archive.length > 0 && <details className="studio-archive">
              <summary>Archive<span>{archive.length}</span></summary>
              <p className="studio-note-line">Earlier projects and studies, kept for the record.</p>
              <ProjectRows items={archive} meta="year" />
            </details>}
          </div>
        </section>
      </main>
  );
}
