import { NextRequest, type NextFetchEvent } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { createNextCrawlerProxy } from "@aman-sagar06077/zappa-analytics/next-crawler";

process.env.ZAPPA_PROJECT_ID = "84c2023d-95b1-46ee-a6d2-3c3ebf1623ee";
process.env.ZAPPA_CRAWLER_KEY = `ZappaCrawler_${"a".repeat(40)}`;

let middleware: typeof import("./middleware").middleware;
let config: typeof import("./middleware").config;

describe("crawler middleware integration", () => {
  const fetchMock = jest.spyOn(globalThis, "fetch");

  beforeAll(async () => {
    ({ middleware, config } = await import("./middleware"));
  });

  beforeEach(() => {
    fetchMock.mockClear();
    fetchMock.mockResolvedValue(new Response(null, { status: 202 }));
  });

  afterAll(() => {
    fetchMock.mockRestore();
  });

  async function runMiddleware(url: string, userAgent: string) {
    const scheduled: Promise<unknown>[] = [];
    const event = { waitUntil: (task: Promise<unknown>) => scheduled.push(task) } as unknown as NextFetchEvent;
    const response = middleware(new NextRequest(url, { headers: { "user-agent": userAgent } }), event);
    await Promise.all(scheduled);
    return { response, scheduled };
  }

  test("schedules a collector POST for an OAI-SearchBot GET to /about", async () => {
    const { response, scheduled } = await runMiddleware("https://www.amansagar.in/about", "OAI-SearchBot/1.0");

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(scheduled).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL, RequestInit];
    expect(url.toString()).toBe("https://www.zappa.in/api/ai-crawlers");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body)).requests[0]).toMatchObject({
      hostname: "www.amansagar.in",
      path: "/about",
      method: "GET",
      userAgent: "OAI-SearchBot/1.0",
    });
  });

  test("real collector completes a delayed delivery that takes longer than 800 ms", async () => {
    fetchMock.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 900));
      return new Response(null, { status: 202 });
    });
    const started = Date.now();

    const { scheduled } = await runMiddleware("https://www.amansagar.in/about", "OAI-SearchBot/1.0");

    expect(scheduled).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(Date.now() - started).toBeGreaterThanOrEqual(800);
  });

  test("reports a true collector timeout", async () => {
    const diagnostics: Array<{ code: string; statusCode?: number }> = [];
    const collector = createNextCrawlerProxy({
      projectId: "84c2023d-95b1-46ee-a6d2-3c3ebf1623ee",
      crawlerKey: process.env.ZAPPA_CRAWLER_KEY,
      timeoutMs: 20,
      onDiagnostic: (diagnostic) => diagnostics.push(diagnostic),
    });
    fetchMock.mockImplementation((_input, init) => new Promise((_resolve, reject) => {
      const signal = (init as RequestInit).signal as AbortSignal;
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));
    const scheduled: Promise<unknown>[] = [];
    const event = { waitUntil: (task: Promise<unknown>) => scheduled.push(task) } as unknown as NextFetchEvent;

    expect(collector(new NextRequest("https://www.amansagar.in/about", {
      headers: { "user-agent": "OAI-SearchBot/1.0" },
    }), event)).toBe(true);
    await Promise.all(scheduled);

    expect(diagnostics).toEqual([{ code: "collector_timeout" }]);
  });

  test("reports collector HTTP errors with their status", async () => {
    const diagnostics: Array<{ code: string; statusCode?: number }> = [];
    const collector = createNextCrawlerProxy({
      projectId: "84c2023d-95b1-46ee-a6d2-3c3ebf1623ee",
      crawlerKey: process.env.ZAPPA_CRAWLER_KEY,
      timeoutMs: 90_000,
      onDiagnostic: (diagnostic) => diagnostics.push(diagnostic),
    });
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    const scheduled: Promise<unknown>[] = [];
    const event = { waitUntil: (task: Promise<unknown>) => scheduled.push(task) } as unknown as NextFetchEvent;

    expect(collector(new NextRequest("https://www.amansagar.in/about", {
      headers: { "user-agent": "OAI-SearchBot/1.0" },
    }), event)).toBe(true);
    await Promise.all(scheduled);

    expect(diagnostics).toEqual([{ code: "collector_http_error", statusCode: 401 }]);
  });

  test.each([
    ["ordinary browser", "https://www.amansagar.in/about", "Mozilla/5.0"],
    ["static asset", "https://www.amansagar.in/images/avatar.webp", "OAI-SearchBot/1.0"],
    ["API route", "https://www.amansagar.in/api/admin/login", "OAI-SearchBot/1.0"],
  ])("does not schedule telemetry for %s", async (_label, url, userAgent) => {
    const { scheduled } = await runMiddleware(url, userAgent);

    expect(scheduled).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("matches public pages and excludes assets and APIs", () => {
    for (const url of ["https://www.amansagar.in/", "https://www.amansagar.in/about"]) {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
    }
    for (const url of [
      "https://www.amansagar.in/api/admin/login",
      "https://www.amansagar.in/_next/static/chunk.js",
      "https://www.amansagar.in/images/avatar.webp",
    ]) {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
    }
  });
});
