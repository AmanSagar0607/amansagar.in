import { agentExportTarget, prefersMarkdown } from "../agent-negotiation";

describe("public agent request negotiation", () => {
  it("keeps browser requests on HTML and honors explicit Markdown preferences", () => {
    expect(prefersMarkdown("text/html,application/xhtml+xml,*/*;q=0.8")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0.5,text/html")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0,*/*")).toBe(false);
    expect(agentExportTarget("/writing/a-post", "text/markdown")).toEqual({ resource: "/writing/a-post", format: "md" });
    expect(agentExportTarget("/index.json", "")).toEqual({ resource: "/", format: "json" });
  });

  it.each(["/admin", "/admin.md", "/admin/login.json", "/api/admin/content.md", "/agent-export/admin.md", "/feed.json", "/openapi.json", "/lottie/human-to-machine.json", "/lottie/machine-to-human.json"])(
    "does not route %s into negotiated page data",
    (path) => expect(agentExportTarget(path, "text/markdown")).toBeNull(),
  );
});
