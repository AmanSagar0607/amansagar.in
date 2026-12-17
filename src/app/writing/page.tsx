import { GlassSurface } from "@/components/ui/glass-surface";
import PreviewLink from "@/components/preview-link";
import type { Metadata } from "next";
import { ArrowUpRight } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { BlogRssLink } from "@/components/blog-rss-link";
import { blogFeedAlternates } from "@/lib/blog-feed";
import { WritingCover } from "@/components/writing-cover";
import { getPublicPosts } from "@/lib/public-posts";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { agentAction } from "@/lib/agent-action";

export const metadata: Metadata = {
  title: "Writing",
  description: "A blog on AI agents, context engineering, product thinking, and building useful software.",
  alternates: {
    canonical: "/writing",
    types: blogFeedAlternates,
  },
  openGraph: {
    title: "Writing | Aman Sagar",
    description: "A blog on AI agents, context engineering, product thinking, and building useful software.",
    url: "/writing",
    type: "website",
  },
};

export default async function BlogPage() {
  if (!(await isPublicPageVisible("/writing"))) notFound();
  const posts = await getPublicPosts();
  const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

  return (
    <main className="page-shell">
      <section className="page-section pb-16 sm:pb-24">
        <PageHeader title="writing." description="Notes on AI agents, engineering, and building software."
          illustration="blog" titleAction={<BlogRssLink />} />

        {posts.length ? (
          <ul className="grid gap-4 px-4 sm:grid-cols-2 sm:px-6" aria-label="Writing posts">
            {posts.map(({ slug, frontmatter }) => {
              const title = frontmatter.title || slug;
              const date = frontmatter.date;
              return (
                <li key={slug} className="min-w-0">
                  <PreviewLink href={`/writing/${slug}`} className="site-glass-card group flex h-full min-w-0 flex-col rounded-2xl border p-2 focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:transition-shadow" {...agentAction("open-post", title, { slug })}><GlassSurface />
                    <WritingCover title={title} slug={slug} image={"cardImage" in frontmatter && typeof frontmatter.cardImage === "string" ? frontmatter.cardImage : typeof frontmatter.image === "string" ? frontmatter.image : undefined} />
                    <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-base leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]">{title}</h2>
                      <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    </div>
                    {typeof frontmatter.description === "string" && frontmatter.description && (
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{frontmatter.description}</p>
                    )}
                    {(date && Number.isFinite(Date.parse(date)) || typeof frontmatter.readTime === "string") && (
                      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-xs text-muted-foreground">
                        {date && Number.isFinite(Date.parse(date)) && <time dateTime={date}>{dateFormat.format(new Date(date))}</time>}
                        {typeof frontmatter.readTime === "string" && <span>{frontmatter.readTime}</span>}
                      </div>
                    )}
                    </div>
                  </PreviewLink>
                </li>
              );
            })}
          </ul>
        ) : <p className="px-4 py-6 text-sm text-muted-foreground sm:px-6">No posts yet.</p>}
      </section>
    </main>
  );
}
