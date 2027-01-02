import "server-only";
import { getAllProjects, getProjectBySlug } from "@/lib/projects";
import { getCmsPublicContent } from "@/lib/cms-public-content";
import type { Project } from "@/types/project";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { repositoryProjectFallbacks, withProjectDetail } from "@/lib/project-details";
import { veycadre } from "@/lib/veycadre";

/** Public project access boundary. The local source remains authoritative until migration. */
export async function getPublicProjects(): Promise<Project[]> {
  if (!(await isPublicPageVisible("/projects"))) return [];
  const cms = await getCmsPublicContent();
  if (cms) {
    const listed = (await cms.projects()).map(withProjectDetail);
    // A CMS entry with the same slug takes over from the one in code.
    return listed.some(({ slug }) => slug === veycadre.slug) ? listed : [veycadre, ...listed];
  }
  return [veycadre, ...repositoryProjectFallbacks.map(withProjectDetail), ...getAllProjects()].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0),
  );
}
export async function getPublicProject(
  slug: string,
): Promise<Project | undefined> {
  if (!(await isPublicPageVisible("/projects"))) return undefined;
  const cms = await getCmsPublicContent();
  if (cms) {
    const projects = await cms.projects();
    const project = projects.find((item) => item.slug === slug || withProjectDetail(item).slug === slug);
    return project ? withProjectDetail(project) : undefined;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined;
  const project = repositoryProjectFallbacks.find((item) => item.slug === slug) ?? getProjectBySlug(slug);
  return project ? withProjectDetail(project) : undefined;
}
export async function getPublicProjectsBySlug(
  slugs: string[],
): Promise<Project[]> {
  const projects = await Promise.all(slugs.map(getPublicProject));
  return projects.filter(
    (project): project is Project => project !== undefined,
  );
}
