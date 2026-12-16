import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "@/components/icons";
import { BlogRssLink } from "@/components/blog-rss-link";
import { blogFeedAlternates } from "@/lib/blog-feed";
import { PageHeader } from "@/components/page-header";
import { getPublicPosts } from "@/lib/public-posts";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { agentAction } from "@/lib/agent-action";

export const metadata: Metadata = {
  title: "Blog",
  description: "A blog on AI agents, context engineering, product thinking, and building useful software.",
  alternates: {
    canonical: "/blog",
    types: blogFeedAlternates,
  },
  openGraph: {
    title: "Blog | Aman Sagar",
    description: "A blog on AI agents, context engineering, product thinking, and building useful software.",
    url: "/blog",
    type: "website",
  },
};

export default async function BlogPage() {
  if (!(await isPublicPageVisible("/blog"))) notFound();
  const posts = await getPublicPosts();
  const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

  return (
    <main className="page-shell">
      <section className="page-section">
        <PageHeader
          illustration="blog"
          title="blog."
          titleAction={<BlogRssLink />}
          description="Notes on AI systems, product engineering, and the practical lessons that come from building real software."
        />

        {posts.length ? (
          <ul className="grid gap-4 px-4 pt-2 pb-6 sm:grid-cols-2 sm:px-6" aria-label="Blog posts">
            {posts.map(({ slug, frontmatter }) => {
              const title = frontmatter.title || slug;
              const date = frontmatter.date;
              return (
                <li key={slug} className="min-w-0">
                  <Link href={`/blog/${slug}`} className="group flex h-full min-w-0 flex-col gap-3 rounded-xl border border-border/70 bg-background p-5 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2" {...agentAction("open-post", title, { slug })}>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]">{title}</h2>
                      <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    </div>
                    {typeof frontmatter.description === "string" && frontmatter.description && (
                      <p className="text-sm leading-relaxed text-muted-foreground">{frontmatter.description}</p>
                    )}
                    {(date && Number.isFinite(Date.parse(date)) || typeof frontmatter.readTime === "string") && (
                      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted-foreground">
                        {date && Number.isFinite(Date.parse(date)) && <time dateTime={date}>{dateFormat.format(new Date(date))}</time>}
                        {typeof frontmatter.readTime === "string" && <span>{frontmatter.readTime}</span>}
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : <p className="px-4 py-6 text-sm text-muted-foreground sm:px-6">No posts yet.</p>}
      </section>
    </main>
  );
}
