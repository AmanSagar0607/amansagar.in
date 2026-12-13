import Link from "next/link";
import type { Metadata } from "next";
import { NotebookPen } from "@/components/icons";
import { RssIcon } from "@thesvg/ui-react/rss";
import { PageHeader } from "@/components/page-header";
import { getPublicPosts } from "@/lib/public-posts";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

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
    types: { "application/rss+xml": [{ url: "/rss.xml", title: "Aman Sagar’s Blog" }] },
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
          titleAction={
            <a href="/rss.xml" type="application/rss+xml" aria-label="Subscribe to the blog with RSS" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
              <RssIcon aria-hidden="true" className="size-3.5" />
              RSS
            </a>
          }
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
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="screen-line-bottom list-row">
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
