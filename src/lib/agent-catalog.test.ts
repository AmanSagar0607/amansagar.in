import { describe, expect, it, jest } from "@jest/globals";

jest.mock("server-only", () => ({}), { virtual: true });
jest.mock("@/lib/public-site-settings", () => ({
  getPublicSiteSettings: async () => ({
    siteTitle: "Aman Sagar",
    siteDescription: "Public portfolio",
    contactEmail: "owner@example.test",
    hiddenPages: ["/contact", "/apps/hidden"],
    activeResumeId: "private-resume-id",
    releaseVersion: "private-release-id",
    socialLinks: [{ label: "Internal", handle: "private-handle", href: "/api/admin/content" }],
  }),
}));
jest.mock("@/lib/public-projects", () => ({ getPublicProjects: async () => [] }));
jest.mock("@/lib/public-posts", () => ({
  getPublicPosts: async () => [{
    slug: "public-post",
    frontmatter: { title: "Public post", date: "2026-01-01", internal: "private-note" },
    content: "---\ninternal: private-note\n---\n<!-- hidden note -->\nPublished prose.",
  }],
}));
jest.mock("@/lib/public-apps", () => ({
  getPublicApps: async () => [{ slug: "hidden", title: "Hidden app", pages: [] }],
}));
jest.mock("@/lib/public-pages", () => ({
  getPublicPages: async () => [
    { slug: "admin", title: "Admin", description: "Private area", content: "Confidential" },
    { slug: "about-portfolio", title: "About this portfolio", description: "", content: "Public information." },
  ],
}));
jest.mock("@/lib/public-skills", () => ({ getPublicSkills: async () => [] }));
jest.mock("@/lib/public-journey", () => ({
  getPublicTracks: async () => [],
  getPublicChallenges: async () => [],
  getAchievements: async () => [],
  getPublicActivities: async () => [
    { slug: "redirect", title: "Redirect", blogSlug: "public-post", trackSlugs: [] },
    {
      slug: "short-entry", title: "Short entry", description: "", content: "Public summary.",
      tags: [], technologies: [], references: [], attachments: [], trackSlugs: [],
    },
  ],
}));

import { getAgentPages } from "@/lib/agent-catalog";

describe("public export catalog", () => {
  it("exports real public pages without leaking hidden routes or private settings", async () => {
    const pages = await getAgentPages();
    const paths = pages.map(({ path }) => path);
    expect(paths).toEqual(expect.arrayContaining(["/", "/resume", "/writing/public-post", "/journey/activity/short-entry", "/about-portfolio"]));
    for (const path of ["/admin", "/contact", "/apps/hidden", "/journey/activity/redirect"]) {
      expect(paths).not.toContain(path);
    }
    expect(paths).toHaveLength(new Set(paths).size);
    expect(pages.find(({ path }) => path === "/writing/public-post")?.markdown).toBe("Published prose.");
    const output = JSON.stringify(pages);
    for (const sensitive of [
      "/api/admin", "private-resume-id", "private-release-id", "private-note",
      "hidden note", "Confidential", "private-handle", "owner@example.test",
    ]) expect(output).not.toContain(sensitive);
  });
});
