import "server-only";
import type { Track } from "@/lib/current-activity";

const profile = "amansagar";

async function fetchAppleNowPlaying(): Promise<Track | null> {
  const response = await fetch(`https://api.listenbrainz.org/1/user/${profile}/playing-now`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return null;

  const { payload } = await response.json();
  const listen = payload?.listens?.[0];
  const metadata = listen?.track_metadata;
  if (payload?.playing_now !== true || listen?.playing_now !== true ||
    metadata?.additional_info?.media_player !== "Apple Music" ||
    typeof metadata.track_name !== "string" || typeof metadata.artist_name !== "string") return null;

  const title = metadata.track_name.trim();
  const artist = metadata.artist_name.trim();
  if (!title || !artist) return null;
  const url = new URL("https://music.apple.com/in/search");
  url.searchParams.set("term", `${title} ${artist}`);
  return { title, artist, url: url.href, explicit: false, provider: "Apple Music" };
}

let cached: { expiresAt: number; result: Promise<Track | null> } | undefined;

export function appleNowPlaying() {
  if (!cached || cached.expiresAt <= Date.now()) {
    cached = { expiresAt: Date.now() + 15_000, result: fetchAppleNowPlaying().catch(() => null) };
  }
  return cached.result;
}
