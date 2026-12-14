import { getAgentPages } from "@/lib/agent-catalog";
import { SITE_URL } from "@/lib/site-url";
import { publicHeaders } from "@/lib/agent-formats";

export const dynamic = "force-dynamic";

export async function GET() {
  const pages = await getAgentPages();
  if (!pages.some((page) => page.path === "/blog")) return new Response(null, { status: 404 });
  const items = pages.filter((page) => page.path.startsWith("/blog/")).map((page) => {
    const url = new URL(page.path, SITE_URL).href;
    const date = new Date(page.date ?? "");
    return {
      id: url, url, title: page.title, summary: page.description,
      content_text: page.markdown, tags: page.tags ?? [],
      date_published: Number.isFinite(date.getTime()) ? date.toISOString() : undefined,
    };
  });
  return Response.json({
    version: "https://jsonfeed.org/version/1.1",
    title: "Aman Sagar’s Blog", home_page_url: `${SITE_URL}/blog`,
    feed_url: `${SITE_URL}/feed.json`, items,
  }, { headers: { ...publicHeaders, "Content-Type": "application/feed+json; charset=utf-8" } });
}
