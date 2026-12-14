import { getAgentPages } from "@/lib/agent-catalog";
import { markdownPath } from "@/lib/agent-formats";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export async function GET() {
  const pages = await getAgentPages();
  const home = pages.find((page) => page.path === "/");
  const singleLine = (text: string) => text.replace(/[\r\n]+/g, " ").replace(/[\[\]]/g, "");
  const links = pages.map((page) =>
    `- [${singleLine(page.title)}](${SITE_URL}${markdownPath(page.path)})${page.description ? `: ${singleLine(page.description)}` : ""}`,
  );
  return new Response([
    `# ${singleLine(home?.title ?? "Aman Sagar")}`,
    ...(home?.description ? [`> ${singleLine(home.description)}`] : []),
    "## Public pages",
    links.join("\n"),
    "## Formats",
    `- [Full public content](${SITE_URL}/llms-full.txt)\n- [Public API specification](${SITE_URL}/openapi.json)`,
  ].join("\n\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
