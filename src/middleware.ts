import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { createNextCrawlerProxy } from "@aman-sagar06077/zappa-analytics/next-crawler";
import { agentExportTarget } from "@/lib/agent-negotiation";

const collectorEndpoint = "https://www.zappa.in/api/ai-crawlers";
let lastCredentialCheck = 0;

async function checkCrawlerCredentials() {
  const projectId = process.env.ZAPPA_PROJECT_ID?.trim();
  const crawlerKey = process.env.ZAPPA_CRAWLER_KEY;
  if (!projectId || !crawlerKey) {
    console.warn("Zappa crawler check: missing_credentials");
    return;
  }
  try {
    const response = await fetch(collectorEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Zappa-Crawler-Key": crawlerKey },
      body: JSON.stringify({ projectId, requests: [] }),
      signal: AbortSignal.timeout(90_000),
      cache: "no-store",
    });
    const body = await response.json().catch(() => null) as { accepted?: number } | null;
    if (response.status === 202 && body?.accepted === 0) {
      console.info(`Zappa crawler check: credentials_valid project=${projectId}`);
    } else {
      console.warn(`Zappa crawler check: collector_rejected HTTP ${response.status}`);
    }
  } catch {
    console.warn("Zappa crawler check: collector_unreachable_or_timeout");
  }
}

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
    async fetchImpl(input, init) {
      const response = await fetch(input, init);
      if (response.ok) {
        const result = await response.clone().json().catch(() => null) as { accepted?: number } | null;
        if (!result || result.accepted === 0) console.warn("Zappa crawler telemetry diagnostic: no_requests_accepted");
      }
      return response;
    },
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
    // Empty authenticated batches validate delivery without creating analytics data.
    if (Date.now() - lastCredentialCheck > 300_000) {
      lastCredentialCheck = Date.now();
      event.waitUntil(checkCrawlerCredentials());
    }
    collectCrawlerRequest?.(request, event);
  }

  if (request.method === "GET" || request.method === "HEAD") {
    const target = agentExportTarget(request.nextUrl.pathname, request.headers.get("accept") ?? "");
    if (target) {
      const url = request.nextUrl.clone();
      url.pathname = `/agent-export${target.resource === "/" ? "" : target.resource}`;
      url.search = "";
      url.searchParams.set("format", target.format);
      return NextResponse.rewrite(url);
    }
  }
  const headers = new Headers(request.headers);
  const requested = request.nextUrl.searchParams.get("view");
  const view = requested === "human" || requested === "machine"
    ? requested
    : request.cookies.get("agent-readable-view")?.value === "machine" ? "machine" : "human";
  headers.set("x-portfolio-agent-view-hint", view);
  headers.set("x-portfolio-agent-path", request.nextUrl.pathname);
  const response = NextResponse.next({ request: { headers } });
  response.headers.append("Vary", "Accept");
  return response;
}

export const config = {
  runtime: "nodejs",
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm)$).*)",
  ],
};
