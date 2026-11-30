import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { createNextCrawlerProxy } from "@aman-sagar06077/zappa-analytics/next-crawler";

const publicHosts = new Set(["amansagar.in", "www.amansagar.in"]);

function configureCrawlerCollector() {
  const projectId = process.env.ZAPPA_PROJECT_ID?.trim();
  const crawlerKey = process.env.ZAPPA_CRAWLER_KEY;
  const validProjectId = projectId && projectId.length <= 36 ? projectId : undefined;
  const validCrawlerKey = crawlerKey && /^ZappaCrawler_[A-Za-z0-9_-]{32,}$/.test(crawlerKey)
    ? crawlerKey
    : undefined;

  return createNextCrawlerProxy({
    projectId: validProjectId,
    crawlerKey: validCrawlerKey,
    timeoutMs: 90_000,
    onDiagnostic(diagnostic) {
      const status = diagnostic.statusCode === undefined ? "" : ` (HTTP ${diagnostic.statusCode})`;
      console.warn(`Zappa crawler telemetry diagnostic: ${diagnostic.code}${status}.`);
    },
  });
}

const collectCrawlerRequest = configureCrawlerCollector();

export function middleware(request: NextRequest, event: NextFetchEvent) {
  const hostname = request.nextUrl.hostname.toLowerCase().replace(/\.$/, "");
  const isPrefetch = request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("purpose")?.toLowerCase().includes("prefetch");
  if (publicHosts.has(hostname) && !isPrefetch) {
    collectCrawlerRequest?.(request, event);
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm)$).*)",
  ],
};
