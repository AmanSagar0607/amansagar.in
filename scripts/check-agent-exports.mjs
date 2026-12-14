import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://localhost:3000";
const request = (path, init) => fetch(new URL(path, base), init);
const index = await request("/llms.txt");
assert.equal(index.status, 200);
const discovery = await index.text();
const urls = [...discovery.matchAll(/^\s*- \[[^\]]+\]\((https:\/\/[^)]+\.md)\)/gm)].map((entry) => new URL(entry[1]));
assert.ok(urls.length > 0, "No Markdown pages discovered");
assert.ok(urls.every((url) => !/^\/(?:admin|api\/admin)(?:[/.]|$)/i.test(url.pathname)));

for (let index = 0; index < urls.length; index += 6) {
  await Promise.all(urls.slice(index, index + 6).map(async (url) => {
    const response = await request(url.pathname);
    assert.equal(response.status, 200, url.pathname);
    assert.match(response.headers.get("content-type") ?? "", /^text\/markdown/);
    assert.match(await response.text(), /^---\n[\s\S]+?\n---\n/);
  }));
}

const negotiated = await request("/", { headers: { Accept: "text/markdown" } });
assert.match(negotiated.headers.get("content-type") ?? "", /^text\/markdown/);
const homepage = await request("/", { headers: { Accept: "text/html" } });
const html = await homepage.text();
assert.match(homepage.headers.get("content-type") ?? "", /^text\/html/);
const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
assert.ok(scripts.length > 0);
for (const [, value] of scripts) assert.ok(JSON.parse(value));
const blocks = [...html.matchAll(/(<[^>]+data-agent-id="[^"]+"[^>]*>)/g)];
assert.ok(blocks.length > 0, "No server-rendered agent sections");
for (const [, tag] of blocks) {
  assert.match(tag, /\sid="[^"]+"/);
  assert.match(tag, /\sdata-agent-type="[^"]+"/);
}
for (const path of ["/?view=machine", "/blog?view=machine"]) {
  const machine = await request(path, { headers: { Accept: "text/html" } });
  assert.equal(machine.status, 200, path);
  const content = await machine.text();
  assert.match(content, /role="tablist" aria-label="Machine formats"/, path);
  const copy = content.match(/<button[^>]*data-action="copy"[^>]*>/)?.[0] ?? "";
  assert.match(copy, /aria-label="Copy MD"/, path);
  assert.match(copy, /data-action-params="/, path);
}
for (const path of ["/admin.md", "/api/public/admin", "/api/public/blog/admin"]) {
  const response = await request(path, { redirect: "manual" });
  assert.equal(response.status, 404, path);
}
const admin = await request("/admin/login", { redirect: "manual" });
assert.match(admin.headers.get("x-robots-tag") ?? "", /noindex, nofollow/);
const api = await request("/openapi.json");
assert.equal((await api.json()).openapi, "3.1.0");
for (const path of ["/api/public/profile", "/api/public/projects", "/api/public/blog"]) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  const records = await response.json();
  for (const page of Array.isArray(records) ? records : [records]) {
    assert.ok(page.markdown);
    assert.ok(!/^\/(?:admin|api\/admin)(?:[/.]|$)/i.test(new URL(page.url).pathname));
  }
}
const feed = await request("/feed.json");
assert.equal((await feed.json()).version, "https://jsonfeed.org/version/1.1");
const registry = await request("/r/portfolio-banner.json");
assert.equal((await registry.json()).name, "portfolio-banner");
const robots = await request("/robots.txt");
assert.match(await robots.text(), /Disallow: \/admin\s+[\s\S]*Disallow: \/api\/admin/);
console.log(`Verified ${urls.length} Markdown exports, HTML JSON-LD, negotiation, and admin exclusion.`);
