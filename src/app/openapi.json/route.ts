import { SITE_URL } from "@/lib/site-url";
import { publicHeaders } from "@/lib/agent-formats";

const resource = { $ref: "#/components/schemas/PublicPage" };
function operation(summary: string, schema: object, parameters?: object[]) {
  return {
    get: {
      summary, ...(parameters ? { parameters } : {}),
      responses: {
        "200": { description: "Published content", content: { "application/json": { schema } } },
        "404": { description: "Public resource not found" },
      },
    },
  };
}
const list = { type: "array", items: resource };

export function GET() {
  return Response.json({
    openapi: "3.1.0",
    info: { title: "Aman Sagar public portfolio", version: "1.0.0" },
    servers: [{ url: SITE_URL }],
    paths: {
      "/api/public/profile": operation("Get the public profile", resource),
      "/api/public/projects": operation("List public projects", list),
      "/api/public/blog": operation("List published posts", list),
      "/api/public/blog/{slug}": operation("Get a published post", resource, [
        { name: "slug", in: "path", required: true, schema: { type: "string" } },
      ]),
    },
    components: { schemas: { PublicPage: {
      type: "object", required: ["title", "url", "tags", "markdown"],
      properties: {
        title: { type: "string" }, description: { type: "string" }, date: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
        url: { type: "string", format: "uri" }, markdown: { type: "string" },
        data: { type: "object", additionalProperties: true },
      },
    } } },
  }, { headers: publicHeaders });
}
