import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const origin = process.env.AEO_VERIFY_ORIGIN || "http://localhost:3107";
const canonicalHost = "https://www.amansagar.in";
const curl = process.platform === "win32" ? "curl.exe" : "curl";
function fetchPage(path, headers = []) {
  const response = execFileSync(curl, ["--silent", "--show-error", "--max-time", "60",
    ...headers.flatMap((header) => ["-H", header]), "-w", "\n%{http_code}", `${origin}${path}`],
  { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
  const split = response.lastIndexOf("\n");
  return { html: response.slice(0, split), status: Number(response.slice(split + 1)) };
}
function attribute(html, tag, attributeName, value, resultName) {
  const tags = html.match(new RegExp(`<${tag}\\b[^>]*>`, "gi")) || [];
  const found = tags.find((item) => item.includes(`${attributeName}="${value}"`));
  return found?.match(new RegExp(`${resultName}="([^"]*)"`))?.[1];
}
const decode = (text) => text.replace(/&amp;/g, "&").replace(/&#x27;|&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
const links = (html, prefix) => [...new Set([...html.matchAll(/href="([^"]+)"/g)]
  .map((match) => decode(match[1])).filter((path) => path.startsWith(prefix)))];

const sitemap = fetchPage("/sitemap.xml");
assert.equal(sitemap.status, 200);
const urls = [...sitemap.html.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => decode(match[1]));
assert.equal(urls.length, new Set(urls).size, "Sitemap must not repeat URLs");
assert(urls.every((url) => new URL(url).origin === canonicalHost));
const blog = fetchPage("/blog");
const projects = fetchPage("/projects");
const routes = [...new Set(["/", "/projects", "/projects/zappa", "/projects/truememory", "/blog", "/contact",
  ...links(blog.html, "/blog/"), ...links(projects.html, "/projects/")])];
let siteUpdatedAt;
for (const path of routes) {
  const { html, status } = fetchPage(path);
  assert.equal(status, 200, `${path}: status`);
  assert.equal(attribute(html, "link", "rel", "canonical", "href"), path === "/" ? canonicalHost : `${canonicalHost}${path}`, `${path}: canonical`);
  assert.equal(attribute(html, "meta", "property", "og:url", "content"), path === "/" ? canonicalHost : `${canonicalHost}${path}`, `${path}: og:url`);
  assert(attribute(html, "meta", "name", "description", "content"), `${path}: description`);
  assert(attribute(html, "meta", "property", "og:title", "content"), `${path}: og:title`);
  assert(attribute(html, "meta", "property", "og:description", "content"), `${path}: og:description`);
  assert(urls.includes(`${canonicalHost}${path}`) || (path === "/" && urls.includes(canonicalHost)), `${path}: sitemap`);
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const type = path === "/" ? "Person" : path.startsWith("/blog/") ? "BlogPosting"
    : path.startsWith("/projects/") ? "SoftwareApplication" : undefined;
  const schema = schemas.find((item) => item["@type"] === type);
  const footerDate = html.match(/Last updated[^<]*<time dateTime="([^"]+)"/s)?.[1];
  assert(footerDate && Number.isFinite(Date.parse(footerDate)), `${path}: site-wide footer date`);
  siteUpdatedAt ??= footerDate;
  assert.equal(footerDate, siteUpdatedAt, `${path}: same site-wide footer date`);
  if (type) assert(schema, `${path}: ${type} in raw HTML`);
  if (type === "BlogPosting") {
    assert(Date.parse(schema.dateModified) >= Date.parse(schema.datePublished), `${path}: update date`);
    assert(Date.parse(footerDate) >= Date.parse(schema.dateModified), `${path}: site date includes article update`);
  }
  if (path === "/") {
    assert(schema.email && schema.sameAs.includes("https://github.com/AmanSagar0607"));
    for (const slug of ["zappa", "truememory"]) assert(html.includes(`href="/projects/${slug}"`), `${slug}: homepage link`);
  }
  if (path === "/blog/supermemory-mem0-alternatives-ai-memory") {
    const expected = "Best Supermemory and Mem0 Alternatives in 2026: A Developer's Guide";
    assert.equal(decode(html.match(/<title>(.*?)<\/title>/s)[1]), expected);
    assert.equal(decode(attribute(html, "meta", "property", "og:title", "content")), expected);
    assert.equal(decode(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]), expected);
  }
  if (path === "/blog/why-ai-agents-need-persistent-memory") assert(html.includes("Update: Context-OS is now called TrueMemory."));
  if (path === "/contact") assert(html.includes("mailto:") && !html.includes("/cdn-cgi/l/email-protection"));
  console.log(`PASS ${path}: 200, canonical, Open Graph, sitemap${type ? `, ${type} JSON-LD` : ""}`);
}
const redirect = fetchPage("/blog?audit=1", ["Host: amansagar.in"]);
assert.equal(redirect.status, 301, "Non-www redirect status");
const headers = execFileSync(curl, ["--silent", "--show-error", "--max-time", "60", "-I", "-H", "Host: amansagar.in", `${origin}/blog?audit=1`], { encoding: "utf8" });
assert.match(headers, /location: https:\/\/www\.amansagar\.in\/blog\?audit=1/i);
console.log(`PASS non-www 301 preserves path and query; sitemap contains ${urls.length} unique URLs`);
