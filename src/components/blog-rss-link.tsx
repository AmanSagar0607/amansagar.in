import { RssIcon } from "@thesvg/ui-react/rss";
import { blogFeedPath } from "@/lib/blog-feed";
import { agentAction } from "@/lib/agent-action";

export function BlogRssLink() {
  return (
    <a href={blogFeedPath} type="application/rss+xml" {...agentAction("open-feed", "Subscribe to the blog with RSS", { href: blogFeedPath, format: "rss" })} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
      <RssIcon aria-hidden="true" className="size-3.5" />
      RSS
    </a>
  );
}
