import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { buildCrawlerPayload, classifyCrawler, forwardCrawlerPayload } from "@/lib/zappa-crawler";

let warnedMissingCredentials = false;

export function middleware(request: NextRequest, event: NextFetchEvent) {
  const projectId = process.env.ZAPPA_PROJECT_ID;
  const crawlerKey = process.env.ZAPPA_CRAWLER_KEY;

  if (projectId && crawlerKey) {
    const payload = buildCrawlerPayload(request, { projectId, crawlerKey }, classifyCrawler);
    if (payload) {
      event.waitUntil(
        forwardCrawlerPayload(payload, crawlerKey).then((status) => {
          if (status !== 202) {
            console.warn(`Zappa crawler telemetry was not accepted (HTTP ${status ?? "network error"}).`);
          }
        }).catch(() => {
          console.warn("Zappa crawler telemetry forwarding failed.");
        }),
      );
    }
  } else if (process.env.NODE_ENV === "production" && !warnedMissingCredentials) {
    warnedMissingCredentials = true;
    console.warn("Zappa crawler telemetry is disabled; configure server-only ZAPPA_PROJECT_ID and ZAPPA_CRAWLER_KEY.");
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm)$).*)",
  ],
};
