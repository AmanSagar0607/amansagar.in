# Zappa AI crawler telemetry on Vercel

The browser analytics SDK cannot observe crawlers that do not run JavaScript. This site uses the Zappa SDK's `createNextCrawlerProxy` collector in Next.js 15 Middleware to recognize crawler-like User-Agent values on eligible production page requests. Middleware passes the request and event to the collector so it can forward telemetry without delaying the page response.

## Configure Vercel

In the `aman-sagar-portfolio` Vercel project, add these server-only environment variables for **Production**:

- `ZAPPA_PROJECT_ID`: the project ID shown by Zappa's Installation setup for this site.
- `ZAPPA_CRAWLER_KEY`: a newly generated private crawler key from the project's **Overview → AI Traffic → AI crawlers** panel.

Do not use the key previously pasted in chat. Rotate it first, and do not use a `NEXT_PUBLIC_` prefix. Do not commit the key or include it in browser code. This middleware only allows `amansagar.in` and `www.amansagar.in`; Vercel preview hostnames are ignored, so Preview environment variables are not needed for this collector.

The endpoint is fixed in the server code to `https://www.zappa.in/api/ai-crawlers`; the crawler key is never sent to a configurable arbitrary host.

## What is collected

For recognized crawler-like User-Agent strings, the collector sends a request ID, timestamp, canonical hostname, query-free path, GET/HEAD method, and a bounded User-Agent. It does not send query strings, request bodies, cookies, referrers, or IP addresses. User-Agent matching is heuristic and is shown as unverified; it does not prove that a request came from the crawler operator.

Next.js Middleware runs before the final route response, so it cannot observe the response status produced later by the page or route handler. These records use `statusCode: 0` to mean “status not captured.” The SDK forwards the request with `NextFetchEvent.waitUntil()`. Middleware logs forwarding failures and non-202 responses without logging the key.

AI referrals are separate: those require an actual visitor click-through from a recognized AI service to the site. A crawler request or an AI mention/search does not create an AI-referral session.

## Verify

After rotating the key and deploying the website, open the Zappa project and select **Overview → AI Traffic → AI crawlers**. Confirm the key is marked configured. Records appear only after a recognized crawler actually requests an eligible production page; a generated test User-Agent is not evidence of a real crawler and should not be sent to production.
