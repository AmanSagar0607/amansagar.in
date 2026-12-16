import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "@/components/icons";
import { BlogRssLink } from "@/components/blog-rss-link";
import { blogFeedAlternates } from "@/lib/blog-feed";
import { WritingCover } from "@/components/writing-cover";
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
    <main className="writing-index mx-auto w-full max-w-[46rem] px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
      <section>
        <header className="mb-8 sm:mb-10">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Writing</h1>
            <BlogRssLink />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Notes on AI agents, engineering, and building software.
          </p>
        </header>

        {posts.length ? (
          <ul className="grid gap-5 sm:grid-cols-2" aria-label="Blog posts">
            {posts.map(({ slug, frontmatter }) => {
              const title = frontmatter.title || slug;
              const date = frontmatter.date;
              return (
                <li key={slug} className="min-w-0">
                  <Link href={`/blog/${slug}`} className="group flex h-full min-w-0 flex-col rounded-2xl border bg-muted/35 p-2 shadow-sm hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:transition-shadow hover:shadow-md" {...agentAction("open-post", title, { slug })}>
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
