import type { InitialContentSnapshot } from "../content-types";
import { describe, expect, it, jest } from "@jest/globals";
import { NextRequest } from "next/server";
import { sponsorsForPage } from "@/lib/sponsors";
jest.mock("server-only", () => ({}), { virtual: true });
import { createInitialContentSnapshot } from "../initial-snapshot";
import {
  ContentService,
  type ContentTransactionRepository,
} from "../content-service";
import {
  createContentRouteHandlers,
  AdminUnauthorizedError,
} from "../content-http";
import { defaultSiteSettings } from "../site-settings";
import { componentBadgeFor, componentOrder } from "@/lib/component-showcase";
import { projectPublicSnapshot } from "../public-snapshot";
function repo(
  initial: InitialContentSnapshot,
): ContentTransactionRepository & { value: InitialContentSnapshot } {
  return {
    value: structuredClone(initial),
    async read() {
      return structuredClone(this.value);
    },
    async transact(operation) {
      const result = operation(structuredClone(this.value));
      this.value = result.snapshot;
      return result.result;
    },
  };
}
function request(method: string, record: unknown) {
  return new NextRequest("https://portfolio.example/api/admin/content", {
    method,
    headers: {
      origin: "https://portfolio.example",
      "content-type": "application/json",
    },
    body: JSON.stringify({ kind: "settings", previousId: "site", record }),
  });
}
describe("public site settings", () => {
  it("migrates actual existing settings and exposes only allowed fields", async () => {
    const source = await createInitialContentSnapshot();
    expect(source.settings).toEqual(defaultSiteSettings);
    Object.assign(source.settings!, { internalSecret: "secret" });
    delete source.settings!.profileStatus;
    delete source.settings!.sponsors;
    expect(projectPublicSnapshot(source).settings.profileStatus).toBe("hidden");
    expect(projectPublicSnapshot(source).settings.sponsors?.ads).toEqual([]);
    expect(
      JSON.stringify(projectPublicSnapshot(source).settings),
    ).not.toContain("secret");
  });
  it("requires admin access, validates updates and invalidates public layout", async () => {
    const store = repo(await createInitialContentSnapshot());
    const revalidate = jest.fn(
      async (paths: import("../revalidation").RevalidationTarget[]) => {
        void paths;
      },
    );
    const denied = createContentRouteHandlers({
      serviceFor: async () =>
        new ContentService(store, async () => {
          throw new AdminUnauthorizedError();
        }),
      revalidate,
    });
    expect((await denied.PUT(request("PUT", defaultSiteSettings))).status).toBe(
      401,
    );
    const routes = createContentRouteHandlers({
      serviceFor: async () => new ContentService(store, async () => {}),
      revalidate,
    });
    const settings = {
      siteTitle: "Updated title",
      siteDescription: "Updated description",
      contactEmail: "owner@example.com",
      profileTagline: "Building useful tools",
      profileStatus: "focus",
      profileRole: "Developer",
      profileBio: "I make software.",
      resumeUrl: "https://example.com/resume.pdf",
      socialLinks: [{ label: "Code", handle: "@owner", href: "https://github.com/owner" }],
      workExperience: [{ id: "company-1", companyName: "Example company", isCurrentEmployer: true, positions: [{ id: "role-1", title: "Engineer", employmentPeriod: { start: "01.2024" }, description: "Builds products", skills: ["TypeScript"] }] }],
      technologyStack: [{ label: "Languages", items: ["TypeScript", "Rust"] }],
      componentShowcase: {
        hidden: ["score-gauge"], list: ["bio-button"], grid: ["route-card", "allocation-chart"],
        badges: [{ id: "beta", label: "Beta", style: "outline" }],
        componentBadges: { "bio-button": "new", "route-card": "beta" },
      },
    };
    expect((await routes.PUT(request("PUT", settings))).status).toBe(200);
    expect(projectPublicSnapshot(store.value).settings).toEqual(expect.objectContaining(settings));
    const showcase = projectPublicSnapshot(store.value).settings.componentShowcase;
    expect(componentOrder("list", showcase).slice(0, 2)).toEqual(["bio-button", "ai-orb"]);
    expect(componentOrder("grid", showcase).slice(0, 2)).toEqual(["route-card", "allocation-chart"]);
    expect(componentBadgeFor("bio-button", showcase)).toMatchObject({ label: "New", style: "subtle" });
    expect(componentBadgeFor("route-card", showcase)).toEqual({ id: "beta", label: "Beta", style: "outline" });
    expect(componentBadgeFor("allocation-chart", showcase)).toBeUndefined();
    const skill = {
      slug: "test-skill", title: "Test skill", description: "Example instructions.",
      markdown: "# Test skill", sourceUrl: "", installCommand: "", position: 0, published: false,
    };
    const saveSkills = (entries: unknown) => new NextRequest("https://example.test/api/admin/content", {
      method: "PUT",
      headers: { origin: "https://example.test", "content-type": "application/json" },
      body: JSON.stringify({ kind: "skills", record: entries }),
    });
    expect((await routes.PUT(saveSkills([skill, skill]))).status).toBe(400);
    expect((await routes.PUT(saveSkills([skill]))).status).toBe(200);
    expect(projectPublicSnapshot(store.value).settings.skills).toEqual([]);
    expect((await routes.PUT(request("PUT", settings))).status).toBe(200);
    expect(store.value.settings?.skills).toEqual([skill]);
    expect((await routes.PUT(request("PUT", { ...settings, componentShowcase: { hidden: [123] } }))).status).toBe(400);
    expect((await routes.PUT(request("PUT", { ...settings, profileStatus: "toString" }))).status).toBe(400);
    expect((await routes.PUT(request("PUT", { ...settings, socialLinks: [{ label: "Bad", handle: "", href: "javascript:alert(1)" }] }))).status).toBe(400);
    expect((await routes.PUT(request("PUT", { ...settings, resumeUrl: "javascript:alert(1)" }))).status).toBe(400);
    expect((await routes.PUT(request("PUT", { ...settings, workExperience: [{ ...settings.workExperience[0], positions: [{ ...settings.workExperience[0].positions[0], employmentPeriod: { start: "13.2024" } }] }] }))).status).toBe(400);
    expect(revalidate.mock.calls[0][0]).toEqual(
      expect.arrayContaining([
        { path: "/", type: "layout" },
        { path: "/contact" },
        { path: "/components" },
      ]),
    );
    expect(
      (
        await routes.PUT(
          request("PUT", { ...settings, contactEmail: "not-an-email" }),
        )
      ).status,
    ).toBe(400);
    expect(projectPublicSnapshot(store.value).settings).toEqual(expect.objectContaining(settings));
    expect((await routes.DELETE(request("DELETE", settings))).status).toBe(405);

    const ad = { id: "app", name: "App", description: "A useful tool.", href: "/apps/tool", logoUrl: "/logo.svg", enabled: true };
    const draft = { ...ad, id: "draft", enabled: false };
    const sponsors = { placement: "top-right", ads: [ad, draft] };
    expect((await routes.PUT(request("PUT", { ...settings, sponsors }))).status).toBe(200);
    expect(store.value.settings?.sponsors).toEqual(sponsors);
    expect(projectPublicSnapshot(store.value).settings.sponsors).toEqual({ placement: "top-right", ads: [ad] });
    expect(sponsorsForPage([ad, draft], "/skills/example")).toEqual([ad]);
    const selected = { ...ad, pages: ["/writing" as const] };
    expect((await routes.PUT(request("PUT", { ...settings, sponsors: { ...sponsors, ads: [selected] } }))).status).toBe(200);
    const ads = projectPublicSnapshot(store.value).settings.sponsors?.ads ?? [];
    expect(sponsorsForPage(ads, "/writing/example")).toEqual([selected]);
    expect(sponsorsForPage(ads, "/projects")).toEqual([]);
    expect(sponsorsForPage([{ ...ad, pages: "all" }], "/admin")).toEqual([]);

    for (const link of ["javascript:alert(1)", "//example.com", "/\\example.com", "https://name:password@example.com"]) {
      expect((await routes.PUT(request("PUT", {
        ...settings,
        sponsors: { ...sponsors, ads: [{ ...ad, href: link }] },
      }))).status).toBe(400);
    }
  });
});
