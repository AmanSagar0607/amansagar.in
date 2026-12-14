import { SITE_URL } from "./site-url";
import type { AgentPage } from "./agent-catalog";

export const markdownPath = (path: string) => path === "/" ? "/index.md" : `${path}.md`;

export function pageMarkdown(page: AgentPage) {
  const fields = {
    title: page.title,
    date: page.date ?? null,
    tags: page.tags ?? [],
    url: new URL(page.path, SITE_URL).href,
  };
  const frontmatter = Object.entries(fields).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join("\n");
  return `---\n${frontmatter}\n---\n\n# ${page.title.replace(/[\r\n]+/g, " ")}\n\n${page.markdown.trim()}\n`;
}

export function publicJson(page: AgentPage) {
  return {
    title: page.title, description: page.description, date: page.date,
    tags: page.tags ?? [], url: new URL(page.path, SITE_URL).href,
    markdown: page.markdown, data: page.data,
  };
}

export const publicHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=0, s-maxage=60, must-revalidate",
};
