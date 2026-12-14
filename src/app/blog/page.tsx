import Link from "next/link";
import type { Metadata } from "next";
import { NotebookPen } from "@/components/icons";
import { BlogRssLink } from "@/components/blog-rss-link";
import { blogFeedAlternates } from "@/lib/blog-feed";
import { PageHeader } from "@/components/page-header";
import { getPublicPosts } from "@/lib/public-posts";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { agentAction } from "@/lib/agent-action";

interface BlogPost {
  slug: string;
  frontmatter: {
    title: string;
    date: string;
    readTime?: string;
  };
}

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
  const posts = (await getPublicPosts()) as unknown as BlogPost[];

  const grouped = posts.reduce<Record<string, BlogPost[]>>((acc, post) => {
    const year = new Date(post.frontmatter.date).getFullYear().toString();
    acc[year] ||= [];
    acc[year].push(post);
    return acc;
  }, {});

  return (
    <main className="page-shell">
      <section className="page-section">
        <PageHeader
          eyebrow="Blog"
          illustration="blog"
          title="blog."
          titleAction={<BlogRssLink />}
          description="Notes on AI systems, product engineering, and the practical lessons that come from building real software."
          meta={`${posts.length} posts`}
        />

        {Object.entries(grouped)
          .sort(([a], [b]) => Number(b) - Number(a))
          .map(([year, yearPosts]) => (
            <section key={year} className="page-section">
              <div className="section-bar screen-line-bottom">
                <h2 className="section-title">{year}.</h2>
                <span className="mono-note">{yearPosts.length} entries</span>
              </div>
              <div className="list-grid">
                {yearPosts.map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="screen-line-bottom list-row" {...agentAction("open-post", post.frontmatter.title, { slug: post.slug })}>
                    <div className="flex items-start gap-3">
                      <NotebookPen className="mt-1 h-4 w-4 text-muted-foreground" />
                      <span className="list-row-title">{post.frontmatter.title}</span>
                    </div>
                    <span className="list-row-meta">
                      {new Date(post.frontmatter.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "2-digit",
                      })}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
      </section>
    </main>
  );
}
