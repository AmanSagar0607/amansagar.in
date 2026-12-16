import "server-only";
import { musicEmbed, type Track } from "@/lib/current-activity";

const profile = "amansagar";

async function findAppleRelease(title: string, artist: string) {
  const search = new URL("https://itunes.apple.com/search");
  search.search = new URLSearchParams({ term: `${title} ${artist}`, country: "in", entity: "song", limit: "8" }).toString();
  const response = await fetch(search, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3500) });
  if (!response.ok) return null;
  const data: { results?: { trackName: string; artistName: string; trackViewUrl: string; trackExplicitness?: string }[] } = await response.json();
  const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();
  const match = data.results?.find((song) => typeof song.trackName === "string" && typeof song.artistName === "string" &&
    normalize(song.trackName) === normalize(title) && normalize(song.artistName) === normalize(artist));
  if (!match?.trackViewUrl) return null;
  const url = new URL(match.trackViewUrl);
  const song = url.searchParams.get("i");
  url.search = song && /^\d+$/.test(song) ? `i=${song}` : "";
  if (musicEmbed(url.href)?.provider !== "Apple Music") return null;
  return { url: url.href, explicit: match.trackExplicitness === "explicit" };
}

async function findAppleArtwork(url: string) {
  const response = await fetch(url, { redirect: "error", next: { revalidate: 3600 }, signal: AbortSignal.timeout(3500) });
  if (!response.ok) return undefined;
  const html = await response.text();
  const artwork = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
  return artwork && /^https:\/\/is\d+-ssl\.mzstatic\.com\//.test(artwork) ? artwork : undefined;
}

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
  const release = await findAppleRelease(title, artist).catch(() => null);
  const artwork = release ? await findAppleArtwork(release.url).catch(() => undefined) : undefined;
  return { title, artist, url: url.href, explicit: false, provider: "Apple Music", ...release, artwork };
}

let cached: { expiresAt: number; result: Promise<Track | null> } | undefined;

export function appleNowPlaying() {
  if (!cached || cached.expiresAt <= Date.now()) {
    cached = { expiresAt: Date.now() + 15_000, result: fetchAppleNowPlaying().catch(() => null) };
  }
  return cached.result;
}
