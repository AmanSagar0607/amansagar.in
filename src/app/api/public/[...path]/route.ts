import { getAgentPages } from "@/lib/agent-catalog";
import { publicHeaders, publicJson } from "@/lib/agent-formats";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  const resource = path === "profile" ? "/" : `/${path}`;
  const collection = path === "projects" || path === "blog";
  if (!collection && path !== "profile" && !/^blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) {
    return Response.json({ error: "Not found" }, { status: 404, headers: publicHeaders });
  }
  const pages = await getAgentPages();
  const page = pages.find((entry) => entry.path === resource);
  if (!page) return Response.json({ error: "Not found" }, { status: 404, headers: publicHeaders });
  return Response.json(
    collection ? pages.filter((entry) => entry.path.startsWith(`${resource}/`)).map(publicJson) : publicJson(page),
    { headers: publicHeaders },
  );
}
