import { getAgentPages } from "@/lib/agent-catalog";
import { pageMarkdown, publicHeaders, publicJson } from "@/lib/agent-formats";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const pathname = `/${path.join("/")}`;
  const page = (await getAgentPages()).find((entry) => entry.path === pathname);
  const headers = { ...publicHeaders, Vary: "Accept", "Cache-Control": "no-store" };
  if (!page) return new Response(null, { status: 404, headers });
  if (new URL(request.url).searchParams.get("format") === "json") {
    return Response.json(publicJson(page), { headers });
  }
  return new Response(pageMarkdown(page), {
    headers: { ...headers, "Content-Type": "text/markdown; charset=utf-8", "Link": `<${publicJson(page).url}>; rel="canonical"` },
  });
}
