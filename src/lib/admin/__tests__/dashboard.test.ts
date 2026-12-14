import { afterEach, describe, expect, it, jest } from "@jest/globals";
jest.mock("server-only", () => ({}), { virtual: true });
import { createInitialContentSnapshot } from "../initial-snapshot";
import { dashboardMetrics } from "../dashboard";
afterEach(() => {
  jest.useRealTimers();
});
describe("dashboard activity metrics", () => {
  it("counts published records by month once, excluding drafts, private and future records", async () => {
    jest.useFakeTimers().setSystemTime(new Date("2026-10-30T12:00:00Z"));
    const data = await createInitialContentSnapshot();
    const post = {
      ...data.posts[0],
      publishedAt: "2026-10-01",
      status: "published" as const,
      visibility: "public" as const,
    };
    const old = data.journey.activities[0];
    data.posts = [
      post,
      { ...post, slug: "private-post", visibility: "private" },
      { ...post, slug: "future-post", publishedAt: "2026-11-01" },
    ];
    data.journey.activities = [
      {
        ...old,
        slug: "linked",
        type: "article",
        blogSlug: post.slug,
        date: "2026-10-01",
        status: "published",
        visibility: "public",
        sample: false,
      },
      {
        ...old,
        slug: "learning",
        date: "2026-10-03",
        status: "published",
        visibility: "public",
        sample: false,
      },
      {
        ...old,
        slug: "draft",
        date: "2026-10-05",
        status: "draft",
        visibility: "private",
        sample: false,
      },
    ];
    const metrics = dashboardMetrics(data);
    expect(metrics.monthlyActivity).toHaveLength(6);
    expect(metrics.monthlyActivity.at(-1)).toEqual({
      month: "2026-10",
      label: "Oct 2026",
      count: 2,
    });
    expect(metrics.publishedPosts).toBe(1);
    expect(metrics.activityTimeline.at(-1)?.publications).toBe(2);
  });

  it("tracks saved versions and dated learning progress in overall activity and recent history", async () => {
    jest.useFakeTimers().setSystemTime(new Date("2026-10-30T12:00:00Z"));
    const data = await createInitialContentSnapshot();
    data.posts = [{
      ...data.posts[0],
      updatedAt: "2026-10-21T12:00:00Z",
      status: "draft",
      visibility: "private",
      sample: false,
      history: [
        { version: 1, updatedAt: "2026-10-18T12:00:00Z", summary: "Created post" },
        { version: 2, updatedAt: "2026-10-21T12:00:00Z", summary: "Updated post" },
      ],
    }];
    data.projects = [];
    data.pages = [];
    data.apps = [];
    data.journey = {
      ...data.journey,
      activities: [],
      challenges: [],
      tracks: [{
        slug: "example", title: "Example track", description: "", technologies: [],
        status: "active", visibility: "private", startDate: "2026-10-01", projectSlugs: [],
        milestones: [{ id: "first", title: "First milestone", completedAt: "2026-10-24" }],
      }],
    };
    const metrics = dashboardMetrics(data);
    expect(metrics.activityTimeline.at(-1)).toMatchObject({ changes: 2, learning: 2, publications: 0 });
    expect(metrics.recentHistory.map((item) => item.summary)).toEqual([
      "Completed track milestone", "Updated post", "Created post", "Started learning track",
    ]);
  });
});
