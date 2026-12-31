import type { Project } from "@/types/project";

/** Machine-readable fields shared by every project listing. */
export function projectData(project: Project) {
  return {
    id: `project-${project.slug}`, title: project.title, url: `/projects/${project.slug}`,
    description: project.description, date: project.date, tags: project.technologies.map(({ name }) => name),
    fields: { Website: project.link, Repository: project.githubUrl },
    structuredData: { "@type": project.githubUrl ? "SoftwareSourceCode" : "CreativeWork", codeRepository: project.githubUrl, image: project.src },
  };
}
