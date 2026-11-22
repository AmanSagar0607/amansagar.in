import {
  buildCrawlerPayload,
  classifyCrawler,
  forwardCrawlerPayload,
  ZAPPA_CRAWLER_ENDPOINT,
} from "./zappa-crawler";

const privateKey = `ZappaCrawler_${"a".repeat(40)}`;
const projectId = "84c2023d-95b1-46ee-a6d2-3c3ebf1623ee";
const request = (url: string, init: RequestInit = {}) => new Request(url, {
  method: "GET",
  headers: { "user-agent": "GPTBot/1.0" },
  ...init,
});

describe("Zappa Next.js crawler telemetry", () => {
  test("records only privacy-safe page metadata and marks the response status as unavailable", () => {
    const payload = buildCrawlerPayload(
      request("https://www.amansagar.in/articles/intro?email=person@example.com&token=private"),
      { projectId, crawlerKey: privateKey },
      classifyCrawler,
      () => new Date("2026-11-22T10:00:00.000Z"),
      () => "request_123456789",
    );

    expect(payload).toEqual({
      projectId,
      requests: [{
        requestId: "request_123456789",
        timestamp: "2026-11-22T10:00:00.000Z",
        hostname: "www.amansagar.in",
        path: "/articles/intro",
        method: "GET",
        statusCode: 0,
        userAgent: "GPTBot/1.0",
      }],
    });
    expect(JSON.stringify(payload)).not.toContain("email");
    expect(JSON.stringify(payload)).not.toContain("token");
  });

  test.each([
    ["ordinary browser", request("https://www.amansagar.in/", { headers: { "user-agent": "Mozilla/5.0" } }), { projectId, crawlerKey: privateKey }],
    ["preview domain", request("https://aman-sagar-portfolio.vercel.app/"), { projectId, crawlerKey: privateKey }],
    ["API route", request("https://www.amansagar.in/api/admin/login"), { projectId, crawlerKey: privateKey }],
    ["static file", request("https://www.amansagar.in/images/avatar.webp"), { projectId, crawlerKey: privateKey }],
    ["POST request", request("https://www.amansagar.in/", { method: "POST" }), { projectId, crawlerKey: privateKey }],
    ["prefetch", request("https://www.amansagar.in/", { headers: { "user-agent": "GPTBot/1.0", purpose: "prefetch" } }), { projectId, crawlerKey: privateKey }],
    ["unrotated/invalid key", request("https://www.amansagar.in/"), { projectId, crawlerKey: "not-a-private-key" }],
  ])("ignores %s", (_label, input, credentials) => {
    expect(buildCrawlerPayload(input as Request, credentials as { projectId: string; crawlerKey: string }, classifyCrawler)).toBeNull();
  });

  test("posts to the fixed Zappa endpoint with the private key in a server request header", async () => {
    const payload = buildCrawlerPayload(
      request("https://amansagar.in/docs"),
      { projectId, crawlerKey: privateKey },
      classifyCrawler,
      () => new Date("2026-11-22T10:00:00.000Z"),
      () => "request_123456789",
    )!;
    const fetchMock = jest.fn(async () => ({ status: 202 }) as Response);

    const status = await forwardCrawlerPayload(payload, privateKey, fetchMock as unknown as typeof fetch);

    expect(status).toBe(202);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(ZAPPA_CRAWLER_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      "Content-Type": "application/json",
      "X-Zappa-Crawler-Key": privateKey,
    });
    expect(JSON.parse(String(init.body))).toEqual(payload);
  });
});
