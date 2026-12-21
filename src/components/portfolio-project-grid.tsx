"use client";

import { AgentReadable } from "@/components/agent-readable";
import Image from "next/image";
import Link from "next/link";
import { agentAction } from "@/lib/agent-action";
import { ExternalLink, Globe, Github } from "@/components/icons";
import { useState, useEffect, useCallback } from "react";
import type { Project } from "@/types/project";
import { cn } from "@/lib/utils";
import { ViewToggle } from "@/components/view-toggle";
import { PortfolioIllustration } from "@/components/portfolio-illustration";

function projectData(project: Project) {
  return {
    id: `project-${project.slug}`, title: project.title, url: `/projects/${project.slug}`,
    description: project.description, date: project.date, tags: project.technologies.map(({ name }) => name),
    fields: { Website: project.link, Repository: project.githubUrl },
    structuredData: { "@type": project.githubUrl ? "SoftwareSourceCode" : "CreativeWork", codeRepository: project.githubUrl, image: project.src },
  };
}

function projectOutcome(project: Project) {
  const title = project.title.toLowerCase();
  if (title.includes("zappa")) return "See traffic and AI referrals with privacy-first web analytics.";
  if (title.includes("truememory") || title.includes("context-os")) return "Keep useful context available across AI conversations and projects.";
  if (title.includes("tool hunt")) return "Find tools for your next design or development project.";
  if (title.includes("fig pro")) return "Create and edit designs together in a real-time collaborative canvas.";
  return project.description;
}

type PortfolioProjectGridProps = {
  projects: Project[];
  className?: string;
  featuredCount?: number;
  description?: string;
  listing?: boolean;
};

export function PortfolioProjectGrid({
  projects,
  className,
  featuredCount = 4,
  description = "Selected work with product screenshots and deployment proof.",
  listing = false,
}: PortfolioProjectGridProps) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const featuredProjects = projects.slice(0, featuredCount);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (
      e.key.toLowerCase() === "g" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !(e.target instanceof HTMLInputElement) &&
      !(e.target instanceof HTMLTextAreaElement)
    ) {
      e.preventDefault();
      setView("grid");
    }
    if (
      e.key.toLowerCase() === "l" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !(e.target instanceof HTMLInputElement) &&
      !(e.target instanceof HTMLTextAreaElement)
    ) {
      e.preventDefault();
      setView("list");
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className={cn(listing && "px-4 pb-6 sm:px-6", className)}>
      <div className={listing ? "mb-4 flex items-center justify-between gap-3" : cn("section-bar", !description && "justify-end")}>
        {(listing || description) && <div className="mono-note">
          {listing ? `${projects.length} ${projects.length === 1 ? "project" : "projects"}` : description}
        </div>}
        <ViewToggle value={view} onChange={setView} label="Project view mode" shortcuts />
      </div>

      {view === "grid" ? (
        <div className={listing ? "grid gap-4 sm:grid-cols-2" : "portfolio-grid"}>
          {!listing && <div className="portfolio-grid-guides" aria-hidden>
            <div />
            <div className="border-r-0" />
          </div>}
          {featuredProjects.map((project) => (
            <AgentReadable as="article" schema="Project" data={projectData(project)}
              key={project.title}
              className={listing ? "site-glass-card project-bio-glass flex min-w-0 flex-col gap-4 border p-3" : "site-glass-card project-bio-glass project-card"}
            >
                  <div className="px-2 pt-1">
                    {listing ? (
                      <h2 className="text-lg leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]"><Link href={`/projects/${project.slug}`} className="hover:underline" {...agentAction("open-project", project.title, { href: projectData(project).url })}>{project.title}</Link></h2>
                    ) : (
                      <h3 className="project-title"><Link href={`/projects/${project.slug}`} {...agentAction("open-project", project.title, { href: projectData(project).url })}>{project.title}</Link></h3>
                    )}
                  </div>

              <Link
                href={project.slug ? `/projects/${project.slug}` : project.link}
                {...agentAction("open-project", project.title, { href: projectData(project).url })}
                target={project.slug ? undefined : "_blank"}
                className={cn("project-frame spotlight-veil", listing && "block")}
                aria-label={project.title}
              >
                {project.src ? <Image
                  src={project.src}
                  alt={project.title}
                  fill
                  sizes="(min-width: 640px) 24rem, 100vw"
                  className="project-cover object-cover object-top"
                /> : <PortfolioIllustration placement="cover" variant="projects" />}
              </Link>

              <div className={cn("flex flex-col gap-2 px-1", listing && "flex-1 gap-3")}>
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{projectOutcome(project)}</p>
                <Link href={project.slug ? `/projects/${project.slug}` : project.link} className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">View project <span aria-hidden="true">↗</span></Link>
                <div className="flex min-w-0 flex-col gap-3">
                  <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                    {project.link ? <Link
                      href={project.link}
                      {...agentAction("open-website", `${project.title} website`, { href: project.link })}
                      target="_blank"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border/70 bg-background/20 px-3 text-xs font-medium shadow-sm backdrop-blur-md transition-colors hover:bg-muted/40"
                      aria-label={`${project.title} website`}
                    >
                      <Globe className="h-4 w-4" />
                      Live URL
                    </Link> : null}
                    {project.githubUrl ? (
                      <Link
                        href={project.githubUrl}
                          {...agentAction("open-source", `${project.title} repository`, { href: project.githubUrl })}
                        target="_blank"
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border/70 bg-background/20 px-3 text-xs font-medium shadow-sm backdrop-blur-md transition-colors hover:bg-muted/40"
                        aria-label={`${project.title} GitHub`}
                      >
                        <Github className="h-4 w-4" />
                        GitHub
                      </Link>
                    ) : null}
                  </div>
                </div>


              </div>
            </AgentReadable>
          ))}
        </div>
      ) : (
        <div className={listing ? "grid gap-3" : "list-grid"}>
          {projects.map((project) => {
            const liveUrl = project.deployment?.url ?? project.link;

            return (
            <AgentReadable as="article" schema="Project" data={projectData(project)} key={project.title} className={listing ? "site-glass-card flex min-w-0 flex-wrap justify-between gap-3 rounded-xl border border-border/70 p-4 sm:flex-nowrap" : "site-glass-card screen-line-bottom list-row"}>
              <div className="flex flex-col gap-2">
                <Link href={`/projects/${project.slug}`} {...agentAction("open-project", project.title, { href: projectData(project).url })} className="list-row-title">
                  {project.title}
                </Link>
              </div>
              <div className="flex min-w-[4.75rem] flex-row items-center justify-end gap-3 self-end sm:flex-col sm:items-end sm:self-auto">
                <span className="list-row-meta">
                  {project.deployment?.platform ?? "Project"}
                </span>
                <div className="link-icon-row">
                  {liveUrl ? <Link
                    href={liveUrl}
                    {...agentAction("open-website", `${project.title} website`, { href: liveUrl })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-action"
                    aria-label={`${project.title} live site`}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link> : null}
                  {project.githubUrl ? (
                    <Link
                      href={project.githubUrl}
                          {...agentAction("open-source", `${project.title} repository`, { href: project.githubUrl })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-action"
                      aria-label={`${project.title} GitHub repository`}
                    >
                      <Github className="h-4 w-4" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </AgentReadable>
          );
          })}
        </div>
      )}
    </div>
  );
}
