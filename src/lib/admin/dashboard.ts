import { isChallengeComplete, reconcileAwards } from "@/lib/journey/logic";
import { publicJourneyActivities } from "./public-journey";
import { isPublicContent } from "./validation";
import type { InitialContentSnapshot } from "./content-types";

export interface DashboardUpdate {
  id: string;
  title: string;
  kind: string;
  date: string;
  href: string;
  status: string;
  visibility?: string;
  sample?: boolean;
  scheduled?: boolean;
  summary?: string;
}
export type DashboardActivityMonth = {
  month: string;
  label: string;
  changes: number;
  learning: number;
  publications: number;
};
export interface DashboardMetrics {
  publishedPosts: number;
  projects: number;
  activities: number;
  activeTracks: number;
  completedChallenges: number;
  earnedAchievements: number;
  drafts: number;
  recentUpdates: DashboardUpdate[];
  monthlyActivity: { month: string; label: string; count: number }[];
  activityTimeline: DashboardActivityMonth[];
  recentHistory: DashboardUpdate[];
  draftQueue?: DashboardUpdate[];
  draftBreakdown?: { posts: number; projects: number; activities: number };
  scheduledPosts?: number;
  nextPublication?: { title: string; date: string; href: string };
}

/** Derive counts and recent activity from source records, without demonstration data. */
export function dashboardMetrics(
  snapshot: InitialContentSnapshot,
): DashboardMetrics {
  const publishedPosts = snapshot.posts.filter((post) => isPublicContent(post));
  const publicActivities = publicJourneyActivities(snapshot);
  const journey = reconcileAwards({
    ...snapshot.journey,
    activities: publicActivities,
  });
  const now = new Date();
  const isPastEvent = (date: string) => Date.parse(date) <= now.getTime();
  const monthRange = Array.from({ length: 12 }, (_, index) => {
    const month = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (11 - index), 1),
    );
    const id = month.toISOString().slice(0, 7);
    return {
      month: id,
      label: month.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    };
  });
  const monthlyActivity = monthRange.slice(-6).map((month) => ({
    ...month,
    count: publicActivities.filter((activity) =>
      new Date(activity.date).toISOString().startsWith(month.month),
    ).length,
  }));
  const allUpdates: DashboardUpdate[] = [
    ...snapshot.posts.map((post) => ({
      id: `post:${post.slug}`,
      title: post.title,
      kind: "Blog post",
      date: post.updatedAt,
      href: `/admin/posts/edit/${post.slug}`,
      status: post.status,
      visibility: post.visibility,
      sample: post.sample,
      scheduled: Date.parse(post.publishedAt) > now.getTime(),
    })),
    ...snapshot.projects.map((item) => ({
      id: `project:${item.slug}`,
      title: item.project.title,
      kind: "Project",
      date: item.updatedAt,
      href: `/admin/projects/edit/${item.slug}`,
      status: item.status,
      visibility: item.visibility,
    })),
    ...snapshot.journey.activities.map((activity) => ({
      id: `activity:${activity.slug}`,
      title: activity.title,
      kind: "Journey",
      date: activity.updatedAt,
      href: `/admin/activities/edit/${activity.slug}`,
      status: activity.status,
      visibility: activity.visibility,
      sample: activity.sample,
      scheduled: Date.parse(activity.date) > now.getTime(),
    })),
  ]
    .filter((item) => Number.isFinite(Date.parse(item.date)))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const scheduledPosts = snapshot.posts
    .filter(
      (post) =>
        post.status === "published" &&
        post.visibility === "public" &&
        !post.sample &&
        Date.parse(post.publishedAt) > now.getTime(),
    )
    .sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt));
  const nextPost = scheduledPosts[0];
  const savedChanges = (
    item: DashboardUpdate,
    history?: { version: number; updatedAt: string; summary: string }[],
  ): DashboardUpdate[] => {
    const versions = (history ?? []).filter((entry) => isPastEvent(entry.updatedAt));
    return [
      ...versions.map((entry) => ({
        ...item, id: `${item.id}:${entry.version}`, date: entry.updatedAt, summary: entry.summary,
      })),
      ...(!versions.some((entry) => entry.updatedAt === item.date) ? [{ ...item, summary: `Updated ${item.kind.toLowerCase()}` }] : []),
    ];
  };
  const updatesById = new Map(allUpdates.map((item) => [item.id, item]));
  const contentChanges = [
    ...snapshot.posts.flatMap((post) => {
      const item = updatesById.get(`post:${post.slug}`);
      return item ? savedChanges(item, post.history) : [];
    }),
    ...snapshot.projects.flatMap((project) => {
      const item = updatesById.get(`project:${project.slug}`);
      return item ? savedChanges(item, project.history) : [];
    }),
    ...allUpdates.filter((item) => item.kind === "Journey" && !item.sample).flatMap((item) => savedChanges(item)),
    ...(snapshot.pages ?? []).flatMap((page) => savedChanges({
      id: `page:${page.slug}`, title: page.title, status: page.status,
      kind: "Page", date: page.updatedAt, href: `/admin/pages/edit/${page.slug}`,
    }, page.history)),
    ...(snapshot.apps ?? []).flatMap((app) => savedChanges({
      id: `app:${app.slug}`, title: app.title, status: app.status,
      kind: "App", date: app.updatedAt, href: `/admin/apps/edit/${app.slug}`,
    }, app.history)),
  ].filter((item) => !item.sample && isPastEvent(item.date));
  const learningEvents = [
    ...snapshot.journey.tracks.flatMap((track) => [
      ...(track.startDate ? [{
        id: `track:${track.slug}`, title: track.title, date: track.startDate,
        kind: "Track", status: track.status, href: `/admin/tracks/edit/${track.slug}`, summary: "Started learning track",
      }] : []),
      ...track.milestones.flatMap((milestone) => milestone.completedAt ? [{
        id: `milestone:${track.slug}:${milestone.id}`, title: milestone.title, date: milestone.completedAt,
        kind: "Track", status: "completed", href: `/admin/tracks/edit/${track.slug}`, summary: "Completed track milestone",
      }] : []),
    ]),
    ...snapshot.journey.challenges.flatMap((challenge) => challenge.completedAt ? [{
      id: `challenge:${challenge.id}`, title: challenge.title, date: challenge.completedAt,
      kind: "Challenge", status: "completed", href: `/admin/challenges/edit/${challenge.id}`, summary: "Completed challenge",
    }] : []),
  ].filter((item) => isPastEvent(item.date));
  const monthOf = (date: string) => new Date(date).toISOString().slice(0, 7);
  return {
    publishedPosts: publishedPosts.length,
    projects: snapshot.projects.length,
    activities: snapshot.journey.activities.length,
    activeTracks: snapshot.journey.tracks.filter(
      (track) => track.status === "active",
    ).length,
    completedChallenges: snapshot.journey.challenges.filter((challenge) =>
      isChallengeComplete(challenge, journey.activities),
    ).length,
    earnedAchievements: journey.awards.length,
    drafts:
      snapshot.posts.filter((post) => post.status === "draft").length +
      snapshot.projects.filter((project) => project.status === "draft").length +
      snapshot.journey.activities.filter(
        (activity) => activity.status === "draft",
      ).length,
    recentUpdates: allUpdates.slice(0, 8),
    monthlyActivity,
    activityTimeline: monthRange.map(({ month, label }) => ({
      month, label,
      changes: contentChanges.filter((item) => monthOf(item.date) === month).length,
      learning: learningEvents.filter((item) => monthOf(item.date) === month).length,
      publications: publishedPosts.filter((post) => monthOf(post.publishedAt) === month).length +
        publicActivities.filter((activity) => !activity.blogSlug && monthOf(activity.date) === month).length,
    })),
    recentHistory: [...contentChanges, ...learningEvents]
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, 5),
    draftQueue: allUpdates
      .filter((item) => item.status === "draft")
      .slice(0, 4),
    draftBreakdown: {
      posts: snapshot.posts.filter((post) => post.status === "draft").length,
      projects: snapshot.projects.filter(
        (project) => project.status === "draft",
      ).length,
      activities: snapshot.journey.activities.filter(
        (activity) => activity.status === "draft",
      ).length,
    },
    scheduledPosts: scheduledPosts.length,
    nextPublication: nextPost
      ? {
          title: nextPost.title,
          date: nextPost.publishedAt,
          href: `/admin/posts/edit/${nextPost.slug}`,
        }
      : undefined,
  };
}
