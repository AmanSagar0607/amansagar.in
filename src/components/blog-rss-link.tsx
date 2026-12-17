import { RssIcon } from "@thesvg/ui-react/rss";
import { blogFeedPath } from "@/lib/blog-feed";
import { agentAction } from "@/lib/agent-action";

export function BlogRssLink() {
  return (
    <a href={blogFeedPath} type="application/rss+xml" {...agentAction("open-feed", "Subscribe to the blog with RSS", { href: blogFeedPath, format: "rss" })} className="article-glass-action gap-1.5 px-3 text-xs font-medium">
      <RssIcon aria-hidden="true" className="size-3.5" />
      RSS
    </a>
  );
}
