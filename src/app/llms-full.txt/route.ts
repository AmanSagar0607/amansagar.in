import { getAgentPages } from "@/lib/agent-catalog";
import { pageMarkdown } from "@/lib/agent-formats";

export const dynamic = "force-dynamic";

export async function GET() {
  const pages = await getAgentPages();
  return new Response(pages.map(pageMarkdown).join("\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
