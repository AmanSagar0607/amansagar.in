import { randomUUID } from "node:crypto";

export const ZAPPA_CRAWLER_ENDPOINT = "https://www.zappa.in/api/ai-crawlers";
const PRIVATE_KEY_PATTERN = /^ZappaCrawler_[A-Za-z0-9_-]{32,}$/;
const ALLOWED_HOSTS = new Set(["amansagar.in", "www.amansagar.in"]);
const STATIC_ASSET_SUFFIX = /\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm)$/i;
const CRAWLER_REGISTRY: Array<{ pattern: RegExp; crawler: string; organization: string; category: string }> = [
  { pattern: /\bOAI-SearchBot\b/i, crawler: "OAI-SearchBot", organization: "OpenAI", category: "ai_search_crawler" },
  { pattern: /\bChatGPT-User\b/i, crawler: "ChatGPT-User", organization: "OpenAI", category: "ai_assistant_fetcher" },
  { pattern: /\bGPTBot\b/i, crawler: "GPTBot", organization: "OpenAI", category: "ai_training_crawler" },
  { pattern: /\bClaude-SearchBot\b/i, crawler: "Claude-SearchBot", organization: "Anthropic", category: "ai_search_crawler" },
  { pattern: /\bClaude-User\b/i, crawler: "Claude-User", organization: "Anthropic", category: "ai_assistant_fetcher" },
  { pattern: /\bClaudeBot\b/i, crawler: "ClaudeBot", organization: "Anthropic", category: "ai_training_crawler" },
  { pattern: /\bPerplexityBot\b/i, crawler: "PerplexityBot", organization: "Perplexity", category: "ai_search_crawler" },
  { pattern: /\bDuckAssistBot\b/i, crawler: "DuckAssistBot", organization: "DuckDuckGo", category: "ai_search_crawler" },
  { pattern: /\bGoogle-Extended\b/i, crawler: "Google-Extended", organization: "Google", category: "ai_training_crawler" },
  { pattern: /\bGoogleOther\b/i, crawler: "GoogleOther", organization: "Google", category: "unknown_bot" },
  { pattern: /\bGooglebot\b/i, crawler: "Googlebot", organization: "Google", category: "general_search_crawler" },
  { pattern: /\bBingbot\b/i, crawler: "Bingbot", organization: "Microsoft", category: "general_search_crawler" },
  { pattern: /\bApplebot\b/i, crawler: "Applebot", organization: "Apple", category: "general_search_crawler" },
  { pattern: /\bAmazonbot\b/i, crawler: "Amazonbot", organization: "Amazon", category: "unknown_bot" },
  { pattern: /\bMeta-ExternalAgent\b/i, crawler: "Meta-ExternalAgent", organization: "Meta", category: "unknown_bot" },
  { pattern: /\bBytespider\b/i, crawler: "Bytespider", organization: "ByteDance", category: "ai_training_crawler" },
  { pattern: /\bCCBot\b/i, crawler: "CCBot", organization: "Common Crawl", category: "unknown_bot" },
];
const GENERIC_BOT = /(?:\bbot\b|crawler|spider|crawl|slurp|scrapy|archiver|headlesschrome|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|pingdom|uptime|statuscake|gtmetrix|facebookexternalhit|slackbot|discordbot)/i;

export type CrawlerRequestLike = {
  url: string;
  method: string;
  headers: Pick<Headers, "get">;
};

export type CrawlerRequestPayload = {
  projectId: string;
  requests: [
    {
      requestId: string;
      timestamp: string;
      hostname: string;
      path: string;
      method: "GET" | "HEAD";
      /** Zero is the API sentinel for a status the Vercel middleware cannot observe. */
      statusCode: 0;
      userAgent: string;
    },
  ];
};

export type CrawlerClassifier = (userAgent: string) => unknown | null;
export type CrawlerFetch = typeof fetch;

/** Heuristic match only; matching a User-Agent does not verify crawler ownership. */
export function classifyCrawler(userAgent: string | null | undefined) {
  if (typeof userAgent !== "string" || !userAgent.trim()) return null;
  const value = userAgent.slice(0, 1024);
  for (const match of CRAWLER_REGISTRY) {
    if (match.pattern.test(value)) {
      return {
        crawler: match.crawler,
        organization: match.organization,
        category: match.category,
        detectionMethod: "known_user_agent_match",
        verificationStatus: "unverified",
      };
    }
  }
  if (GENERIC_BOT.test(value)) {
    return {
      crawler: "Unknown bot",
      organization: "Unknown",
      category: "unknown_bot",
      detectionMethod: "generic_user_agent_match",
      verificationStatus: "unverified",
    };
  }
  return null;
}

export function buildCrawlerPayload(
  request: CrawlerRequestLike,
  credentials: { projectId?: string; crawlerKey?: string },
  classify: CrawlerClassifier,
  now: () => Date = () => new Date(),
  createRequestId: () => string = () => randomUUID(),
): CrawlerRequestPayload | null {
  const projectId = credentials.projectId?.trim();
  const crawlerKey = credentials.crawlerKey;
  if (!projectId || projectId.length > 36 || !crawlerKey || !PRIVATE_KEY_PATTERN.test(crawlerKey)) return null;

  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") return null;
  if (request.headers.get("next-router-prefetch") === "1" || request.headers.get("purpose")?.toLowerCase().includes("prefetch")) return null;

  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  const path = url.pathname;
  if (!ALLOWED_HOSTS.has(hostname)) return null;
  if (path === "/api" || path.startsWith("/api/") || path === "/_next" || path.startsWith("/_next/") || path === "/_vercel" || path.startsWith("/_vercel/")) return null;
  if (STATIC_ASSET_SUFFIX.test(path) || !path.startsWith("/") || path.length > 511 || path.includes("..") || /[\u0000-\u0020\u007f]/.test(path)) return null;

  const userAgent = request.headers.get("user-agent")?.trim().slice(0, 1024) ?? "";
  if (!userAgent || !classify(userAgent)) return null;

  return {
    projectId,
    requests: [
      {
        requestId: createRequestId(),
        timestamp: now().toISOString(),
        hostname,
        path,
        method,
        // Next.js Middleware runs before the route and cannot see its final status.
        statusCode: 0,
        userAgent,
      },
    ],
  };
}

/** Sends the same idempotent event at most twice; telemetry never blocks the page response. */
export async function forwardCrawlerPayload(
  payload: CrawlerRequestPayload,
  crawlerKey: string,
  fetchImpl: CrawlerFetch = fetch,
): Promise<number | null> {
  if (!PRIVATE_KEY_PATTERN.test(crawlerKey)) return null;
  const body = JSON.stringify(payload);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 900);
    try {
      const response = await fetchImpl(ZAPPA_CRAWLER_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Zappa-Crawler-Key": crawlerKey,
        },
        body,
        signal: controller.signal,
      });
      if (response.status === 202 || response.status < 500 || attempt === 1) return response.status;
    } catch {
      if (attempt === 1) return null;
    } finally {
      clearTimeout(timeout);
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  return null;
}
