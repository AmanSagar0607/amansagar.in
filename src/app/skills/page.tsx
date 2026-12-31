import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { NotebookPen } from "@/components/icons";
import { getPublicSkills } from "@/lib/public-skills";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { agentAction } from "@/lib/agent-action";

const description = "My engineering skills and reusable instructions for working with AI agents.";

export const metadata: Metadata = {
  title: "Skills",
  description,
  alternates: { canonical: "/skills" },
};

export default async function SkillsPage() {
  if (!(await isPublicPageVisible("/skills"))) notFound();
  const skills = await getPublicSkills();

  return (
    <main className="studio-read page-shell">
      <section className="page-section">
        <PageHeader eyebrow="Skills" title="skills." description={description} illustration="blog" meta={`${skills.length} ${skills.length === 1 ? "skill" : "skills"}`} />
        {skills.length ? (
          <div className="list-grid">
            {skills.map((skill) => (
              <Link key={skill.slug} href={`/skills/${skill.slug}`} className="screen-line-bottom list-row" {...agentAction("open-skill", skill.title, { slug: skill.slug })}>
                <div className="flex min-w-0 items-start gap-3">
                  <NotebookPen aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <span className="list-row-title block">{skill.title}</span>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{skill.description}</p>
                  </div>
                </div>
                <span className="list-row-meta">{skill.slug === "aman-resume-skills" ? "Pinned guide" : "View skill"} <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        ) : <p className="px-4 py-6 text-sm text-muted-foreground sm:px-6">No skills have been published yet.</p>}
      </section>
    </main>
  );
}
