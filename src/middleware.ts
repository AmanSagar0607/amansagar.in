import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { createNextCrawlerProxy } from "@aman-sagar06077/zappa-analytics/next-crawler";

const publicHosts = new Set(["amansagar.in", "www.amansagar.in"]);

function configureCrawlerCollector() {
  const projectId = process.env.ZAPPA_PROJECT_ID?.trim();
  const crawlerKey = process.env.ZAPPA_CRAWLER_KEY;

  if (!projectId || projectId.length > 36 || !crawlerKey || !/^ZappaCrawler_[A-Za-z0-9_-]{32,}$/.test(crawlerKey)) {
    if (process.env.NODE_ENV === "production") {
      console.warn("Zappa crawler telemetry is disabled; configure valid server-only ZAPPA_PROJECT_ID and ZAPPA_CRAWLER_KEY.");
    }
    return undefined;
  }

  return createNextCrawlerProxy({
    projectId,
    crawlerKey,
    async fetchImpl(url, init) {
      try {
        const response = await fetch(url, { ...init, redirect: "error" });
        if (response.status !== 202) {
          console.warn(`Zappa crawler telemetry was not accepted (HTTP ${response.status}).`);
        }
        return response;
      } catch {
        console.warn("Zappa crawler telemetry forwarding failed.");
      }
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
