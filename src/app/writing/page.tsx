import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { BlogRssLink } from "@/components/blog-rss-link";
import { blogFeedAlternates } from "@/lib/blog-feed";
import { WritingCover } from "@/components/writing-cover";
import { WorkList } from "@/components/studio/work-list";
import { getPublicPosts } from "@/lib/public-posts";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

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
        <PageHeader wide title="writing." description="Notes on AI agents, engineering, and building software."
          illustration="blog" titleAction={<BlogRssLink />} />

        {posts.length ? (
          <div className="px-4 sm:px-6">
            <WorkList heading="Posts" icon="writing" label="Writing posts" action="open-post" items={posts.map(({ slug, frontmatter }) => {
              const title = frontmatter.title || slug;
              const date = frontmatter.date;
              const image = "cardImage" in frontmatter && typeof frontmatter.cardImage === "string" ? frontmatter.cardImage : typeof frontmatter.image === "string" ? frontmatter.image : undefined;
              return {
                id: slug, title, href: `/writing/${slug}`,
                text: typeof frontmatter.description === "string" ? frontmatter.description : undefined,
                art: <WritingCover title={title} slug={slug} image={image} />,
                meta: [date && Number.isFinite(Date.parse(date)) ? dateFormat.format(new Date(date)) : "", typeof frontmatter.readTime === "string" ? frontmatter.readTime : ""].filter(Boolean),
                tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : undefined,
              };
            })} />
          </div>
        ) : <p className="px-4 py-6 text-sm text-muted-foreground sm:px-6">No posts yet.</p>}
      </section>
    </main>
  );
}
