import { BackLink } from "@/components/back-link";
import { GlassSurface } from "@/components/ui/glass-surface";
import { AgentReadable } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import Link from "next/link";
import { ExternalLink, Github, LayoutGrid, Zap, GitBranch, Lightbulb } from "@/components/icons";
import { getPublicProject, getPublicProjects } from "@/lib/public-projects";
import { Heading } from "@/components/heading";
import { PortfolioIllustration } from "@/components/portfolio-illustration";
import { TechStack } from "@/components/ui/tech-stack";
import { getPublicActivities, getPublicTracks } from '@/lib/public-journey';
import { activityHref } from '@/lib/journey/logic';
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { projectDetail } from "@/lib/project-details";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  if (!project) return {};
  const detail = projectDetail(project);
  const title = detail?.heading ?? project.title;
  const description = detail?.description ?? project.description;

  return {
    title: { absolute: detail ? title : `${title} | Aman Sagar` },
    description,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/projects/${project.slug}`,
      type: "article",
      images: [project.src || "/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [project.src || "/opengraph-image"],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  if (!(await isPublicPageVisible("/projects"))) notFound();
  const project = await getPublicProject(slug);

  if (!project) notFound();
  const relatedActivities = (await getPublicActivities()).filter(a => a.projectSlugs.includes(slug));
  const relatedTracks = (await getPublicTracks()).filter(t => t.projectSlugs.includes(slug) || relatedActivities.some(a => a.trackSlugs.includes(t.slug)));

  return (
    <main className="studio-read project-page page-shell min-h-screen px-4 py-12 md:px-8 md:py-14">
        <AgentReadable as="article" schema="Project" className="mx-auto max-w-[46rem]" data={{
          id: `project-${slug}`, title: projectDetail(project)?.heading ?? project.title, url: `/projects/${slug}`,
          description: project.description, date: project.date, markdown: project.overview,
          tags: project.technologies.map(({ name }) => name),
          fields: { Website: project.link, Repository: project.githubUrl, Features: project.features, Challenges: project.challenges, Learnings: project.learnings },
          structuredData: { "@type": project.githubUrl ? "SoftwareSourceCode" : "CreativeWork", codeRepository: project.githubUrl, image: project.src },
        }}>
          <div className="page-header-illustrated relative isolate grid gap-4 pt-6 pb-4 sm:pt-8">
            <div className="min-w-0">
              <p className="project-eyebrow mb-2 font-mono text-[12px] text-[#6e6e6e] dark:text-[#7a7a7a]">
                Project
              </p>
              <div className="back-row"><BackLink /><Heading as="h1" className="mb-2 text-black dark:text-white">
                {projectDetail(project)?.heading ?? project.title}
              </Heading></div>
              <p className="project-lead text-base leading-7 text-[#4a4a4a] dark:text-[#b0b0b0] md:text-lg">
                {project.description}
              </p>
              {/* Studio shows the facts here in one line instead of in their own card. */}
              {(project.date || project.deployment) && <p className="project-meta">
                {project.date && <span>{new Date(project.date).toLocaleDateString("en-US", { year: "numeric", month: "long" })}</span>}
                {project.deployment && <a href={project.deployment.url} target="_blank" rel="noopener noreferrer">{project.deployment.platform}</a>}
              </p>}
            </div>
            <PortfolioIllustration placement="header" variant="projects" />
          </div>

        {/*
        <div className="relative mb-8 mt-8 h-64 w-full overflow-hidden rounded-xl border border-neutral-200 md:h-96">
          <Image
            src={project.src}
            alt={project.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 80vw"
          />
        </div>
        */}

        <div className="project-actions mx-auto mt-6 grid max-w-[46rem] grid-cols-2 gap-3">

          {project.link && (
            <a
              href={project.link}
              {...agentAction("open-project", "Open live project", { href: project.link })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-lg border border-neutral-200 bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:border-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
            >
              Live
              <ExternalLink className="ml-2 h-3.5 w-3.5" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              {...agentAction("open-source", "Open source repository", { href: project.githubUrl })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <Github className="mr-2 h-4 w-4" />
              Code
            </a>
          )}
        </div>

        {project.src && <div className="project-cover">
          {/* eslint-disable-next-line @next/next/no-img-element -- Covers come from any host the CMS allows. */}
          <img src={project.src} alt={`${project.title} screen`} />
        </div>}

        <div className="project-body mx-auto mt-6 grid max-w-[46rem] grid-cols-1 gap-5">
          <div className="min-w-0 space-y-5">
            <div className="site-glass-card rounded-2xl border p-6 "><GlassSurface />
              <div className="mb-4 flex items-center gap-2">
                <LayoutGrid className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Project Overview</h2>
              </div>
              <p className="leading-relaxed text-neutral-600 dark:text-neutral-400">
                {project.overview}
              </p>
            </div>

            {project.features && project.features.length > 0 && (
              <div className="site-glass-card rounded-2xl border p-5 "><GlassSurface />
                <div className="mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-blue-500" />
                  <h3 className="font-medium">Key Features</h3>
                </div>
                <ul className="space-y-2">
                  {project.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start leading-7 text-sm text-neutral-600 dark:text-neutral-400"
                    >
                      <span className="mr-2">•</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5">
              {project.challenges && project.challenges.length > 0 && (
                <div className="site-glass-card rounded-2xl border p-5 "><GlassSurface />
                  <div className="mb-3 flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-yellow-500" />
                    <h3 className="font-medium">Challenges</h3>
                  </div>
                  <ul className="space-y-2">
                    {project.challenges.map((challenge, index) => (
                      <li
                        key={index}
                        className="flex items-start leading-7 text-sm text-neutral-600 dark:text-neutral-400"
                      >
                        <span className="mr-2">•</span>
                        {challenge}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.learnings && project.learnings.length > 0 && (
                <div className="site-glass-card rounded-2xl border p-5 "><GlassSurface />
                  <div className="mb-3 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-blue-500" />
                    <h3 className="font-medium">Key Learnings</h3>
                  </div>
                  <ul className="space-y-2">
                    {project.learnings.map((learning, index) => (
                      <li
                        key={index}
                        className="flex items-start leading-7 text-sm text-neutral-600 dark:text-neutral-400"
                      >
                        <span className="mr-2">•</span>
                        {learning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 space-y-5">
            <div className="project-facts site-glass-card rounded-2xl border p-5 "><GlassSurface />
              <h3 className="mb-4 font-medium">Project Details</h3>
              <div className="space-y-4">
                {project.date && (
                  <div>
                    <p className="text-xs text-neutral-500">Date</p>
                    <p className="text-sm">
                      {new Date(project.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                      })}
                    </p>
                  </div>
                )}

                {project.deployment && (
                  <div>
                    <p className="text-xs text-neutral-500">Deployment</p>
                    <a
                      href={project.deployment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm transition-colors hover:text-primary"
                    >
                      {project.deployment.platform}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="site-glass-card overflow-hidden rounded-2xl border"><GlassSurface />
              <div className="space-y-5 px-5 pt-5 pb-7 sm:px-6 sm:pt-6 sm:pb-8">
              <h3 className="font-medium">Technology Stack</h3>
              <TechStack
                technologies={project.technologies}
                developmentTools={project.developmentTools}
                designTools={project.designTools}
              />
              </div>

            </div>
          </div>
        </div>
        </AgentReadable>
      {(relatedActivities.length > 0 || relatedTracks.length > 0) && <section className="mx-auto mt-8 max-w-[46rem] py-6">
        <h2 className="text-lg font-medium">Behind the build</h2>
        <p className="mt-2 text-sm text-muted-foreground">Learning, research and milestones connected to this project.</p>
        <ul className="mt-4 space-y-3 text-sm">{relatedTracks.map(t => <li key={t.slug}><Link className="link-underline" href={`/journey/${t.slug}`}>Track: {t.title}</Link></li>)}{relatedActivities.map(a => <li key={a.slug}><Link className="link-underline" href={activityHref(a)}>{a.title}</Link></li>)}</ul>
      </section>}
    </main>
  );
}
