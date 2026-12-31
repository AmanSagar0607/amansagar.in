import { TapSounds } from "@/components/tap-sounds";
import { Suspense, type ReactNode } from "react";
import { HeroPlayground } from "@/components/hero-playground";
import { PageAvatar, PlaybackProvider, Listening, SharedPlaylist } from "@/components/current-activity";
import { LatestXPost } from "@/components/ui/twitter-post-card";
import GitHubActivity, { type Contribution } from "@/components/ui/rare-github-activity";
import { defaultSiteSettings, type SiteSettings } from "@/lib/admin/site-settings";
import { defaultActivity } from "@/lib/current-activity";
import { defaultNotepad } from "@/lib/notepad";
import { getCachedContributions } from "@/lib/get-cached-contributions";

export async function Contributions({ username }: { username: string }) {
  const data = await getCachedContributions(username).catch(() => []);
  const contributions: Contribution[] = data.flatMap(({ date, count, level }) =>
    level >= 0 && level <= 4 ? [{ date, count, level: level as Contribution["level"] }] : []);
  return contributions.length ? <GitHubActivity username={username} contributions={contributions} months={4} cellSize={16} accent={["var(--github-cell-0)", "var(--github-cell-1)", "var(--github-cell-2)", "var(--github-cell-3)", "var(--github-cell-4)"]} className="github-glass-preview" /> : <p>GitHub activity is unavailable.</p>;
}

const fallbackStack = [
  { label: "Language", items: ["TypeScript", "JavaScript", "Python"] },
  { label: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "shadcn/ui", "Radix UI", "Base UI", "Motion", "Expo", "TanStack", "MobX-State-Tree"] },
  { label: "Backend & Database", items: ["Node.js", "Python", "Bun", "PostgreSQL", "MongoDB", "Redis", "nginx"] },
  { label: "Workflow & AI", items: ["Cursor", "Claude", "Gemini", "ChatGPT", "Git", "GitHub", "Docker", "Vercel"] },
  { label: "Analytics", items: ["OpenPanel", "PostHog"] },
  { label: "Design", items: ["Figma", "Paper", "Photoshop"] },
];

export function GlobalPlayground({ settings, studio = false, children }: { settings: SiteSettings; studio?: boolean; children: ReactNode }) {
  const activity = settings.activity ?? defaultActivity;
  const notepad = settings.notepad ?? defaultNotepad;
  const gallery = settings.photoGallery?.folders.find(folder => folder.id === settings.photoGallery?.activeFolder)
    ?.photos.filter(photo => photo.visible).map(({ id, url, alt }) => ({ id, url, alt })) ?? [];
  const bio = {
    name: settings.siteTitle, role: settings.profileRole ?? defaultSiteSettings.profileRole,
    avatar: settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp",
    description: settings.profileBio ?? defaultSiteSettings.profileBio ?? "", status: settings.profileStatus,
  };
  const github = (settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []).find(link => link.label.toLowerCase() === "github");
  const username = github?.href.match(/^https:\/\/github\.com\/([a-z\d-]+)\/?$/i)?.[1];
  return (
    <PlaybackProvider pinnedTrack={activity.music === "pick" && activity.url ? { title: activity.pick, artist: "Pinned pick", url: activity.url, explicit: false } : undefined} live={activity.music === "live" || activity.music === "apple-live"} refreshInterval={activity.music === "apple-live" ? 5000 : undefined}>
      <HeroPlayground studio={studio} profileDetails={{
        focus: settings.profileFocus ?? defaultSiteSettings.profileFocus ?? "AI systems",
        current: settings.profileRole ?? defaultSiteSettings.profileRole ?? "Software Engineer",
        location: settings.profileLocation ?? defaultSiteSettings.profileLocation ?? "India",
        availability: settings.profileAvailability ?? defaultSiteSettings.profileAvailability ?? "Open to product work",
      }} analyticsCardStyle={settings.zappaAnalyticsCardStyle} analyticsSharingUrl={settings.zappaAnalyticsSharingUrl} analyticsDays={settings.analyticsDays} visitorWindowVisibility={settings.visitorWindowVisibility} order={settings.heroWidgetOrder} photos={settings.photoGallery} layout={settings.heroWidgets} stack={settings.technologyStack ?? fallbackStack} bio={bio}
        latestPost={<LatestXPost postUrl={settings.featuredXPost?.url} />} gallery={gallery}
        showLibrary={settings.photoGallery?.showLibrary !== false}
        notepad={notepad.enabled ? notepad : undefined} music={<Listening activity={activity} />}
        playlist={<SharedPlaylist url={activity.playlistUrl} tracks={activity.playlistTracks} />}
        activity={username ? <Suspense fallback={<p>Loading contributions…</p>}><Contributions username={username} /></Suspense> : undefined}>
        <TapSounds />
        {!studio && <PageAvatar activity={activity} />}
        {children}
      </HeroPlayground>
    </PlaybackProvider>
  );
}
