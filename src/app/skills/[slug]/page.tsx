import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUpRight } from "@/components/icons";
import { SkillCopyButton } from "@/components/skill-copy-button";
import { getPublicSkills } from "@/lib/public-skills";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

type SkillPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: SkillPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!(await isPublicPageVisible("/skills"))) return {};
  const skill = (await getPublicSkills()).find((entry) => entry.slug === slug);
  if (!skill) return {};
  return { title: skill.title, description: skill.description, alternates: { canonical: `/skills/${skill.slug}` } };
}

export default async function SkillPage({ params }: SkillPageProps) {
  const { slug } = await params;
  if (!(await isPublicPageVisible("/skills"))) notFound();
  const skills = await getPublicSkills();
  const index = skills.findIndex((entry) => entry.slug === slug);
  if (index < 0) notFound();
  const skill = skills[index];
  const previous = skills[index - 1];
  const next = skills[index + 1];
  const markdown = skill.markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

  return (
    <main className="page-shell min-w-0">
      <article className="space-y-8 px-4 pt-6 pb-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/skills" className="link-underline">Skills</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="break-all">{skill.slug}</span>
        </nav>
        <header className="space-y-3 border-b pb-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="min-w-0 text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-4xl">{skill.title}</h1>
            {skill.sourceUrl && (
              <a href={skill.sourceUrl} className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
                Source <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            )}
          </div>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">{skill.description}</p>
        </header>
        {skill.installCommand && (
          <section aria-labelledby="install-heading" className="space-y-2">
            <h2 id="install-heading" className="text-sm font-medium">Install</h2>
            <div className="flex min-w-0 items-center gap-2 rounded-lg border bg-muted/50 p-2 pl-3">
              <code className="min-w-0 flex-1 font-mono text-xs whitespace-pre-wrap [overflow-wrap:anywhere] sm:text-sm">{skill.installCommand}</code>
              <SkillCopyButton text={skill.installCommand} format="install-command" />
            </div>
          </section>
        )}
        <section aria-label="Skill instructions" className="min-w-0 rounded-xl border">
          <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2">
            <h2 className="font-mono text-xs font-medium">SKILL.md</h2>
            <SkillCopyButton text={skill.markdown} format="skill-markdown" />
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none overflow-x-auto p-4 [overflow-wrap:anywhere] sm:p-6">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              skipHtml
              urlTransform={(url) => {
                const safeUrl = defaultUrlTransform(url);
                if (!safeUrl || !skill.sourceUrl || /^(?:[\w+.-]+:|#|\/\/)/.test(safeUrl)) return safeUrl;
                return new URL(safeUrl, skill.sourceUrl).href;
              }}
            >
              {markdown}
            </ReactMarkdown>
          </div>
        </section>
        {(previous || next) && (
          <nav aria-label="Adjacent skills" className="flex flex-wrap justify-between gap-3 border-t pt-4 text-sm">
            {previous && <Link href={`/skills/${previous.slug}`} className="link-underline">← {previous.title}</Link>}
            {next && <Link href={`/skills/${next.slug}`} className="link-underline ml-auto">{next.title} →</Link>}
          </nav>
        )}
      </article>
    </main>
  );
}
