import { getPublicPosts } from "@/lib/public-posts";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { SITE_URL } from "@/lib/site-url";
import { blogFeedPath } from "@/lib/blog-feed";

// Read published CMS content for each request, including scheduled posts.
export const dynamic = "force-dynamic";

const entities: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
};

function escapeXml(value: string): string {
  return value.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/[&<>"']/g, (character) => entities[character]);
}

export async function GET() {
  if (!(await isPublicPageVisible("/writing"))) return new Response(null, { status: 404 });

  const posts = await getPublicPosts();
  const items = posts.map(({ slug, frontmatter }) => {
    const link = escapeXml(new URL(`/writing/${encodeURIComponent(slug)}`, SITE_URL).href);
    const title = escapeXml(frontmatter.title || slug);
    const description = typeof frontmatter.description === "string" ? escapeXml(frontmatter.description) : "";
    const date = new Date(frontmatter.date ?? "");
    return `    <item>
      <title>${title}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>${description ? `\n      <description>${description}</description>` : ""}${Number.isFinite(date.getTime()) ? `\n      <pubDate>${date.toUTCString()}</pubDate>` : ""}
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Aman Sagar’s Writing</title>
    <link>${SITE_URL}/writing</link>
    <description>Notes on AI systems, product engineering, and building software.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}${blogFeedPath}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
