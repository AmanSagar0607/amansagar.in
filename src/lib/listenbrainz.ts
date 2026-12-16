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

type Listen = {
  playing_now?: boolean;
  track_metadata?: { track_name?: string; artist_name?: string; additional_info?: { media_player?: string } };
};

async function readListens(path: string) {
  const response = await fetch(`https://api.listenbrainz.org/1/user/${profile}/${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(3500),
  });
  if (!response.ok) return null;
  const result: { payload?: { playing_now?: boolean; listens?: Listen[] } } = await response.json();
  return result.payload ?? null;
}

function toAppleTrack(listen?: Listen): Track | null {
  const metadata = listen?.track_metadata;
  if (metadata?.additional_info?.media_player !== "Apple Music" ||
    typeof metadata.track_name !== "string" || typeof metadata.artist_name !== "string") return null;
  const title = metadata.track_name.trim();
  const artist = metadata.artist_name.trim();
  if (!title || !artist) return null;
  const url = new URL("https://music.apple.com/in/search");
  url.searchParams.set("term", `${title} ${artist}`);
  return { title, artist, url: url.href, explicit: false, provider: "Apple Music" };
}

async function fetchAppleNowPlaying(): Promise<Track | null> {
  const playing = await readListens("playing-now").catch(() => null);
  const live = playing?.listens?.find((listen) => listen.playing_now === true);
  const current = playing?.playing_now === true ? toAppleTrack(live) : null;
  if (current) return current;

  const history = await readListens("listens?count=25").catch(() => null);
  for (const listen of history?.listens ?? []) {
    const last = toAppleTrack(listen);
    if (last) return { ...last, status: "last-played" };
  }
  return null;
}

export async function enrichAppleTrack(track: Track) {
  const release = await findAppleRelease(track.title, track.artist).catch(() => null);
  const artwork = release ? await findAppleArtwork(release.url).catch(() => undefined) : undefined;
  return { ...track, ...release, artwork };
}

let cached: { expiresAt: number; result: Promise<Track | null> } | undefined;

export function appleNowPlaying() {
  if (!cached || cached.expiresAt <= Date.now()) {
    cached = { expiresAt: Date.now() + 15_000, result: fetchAppleNowPlaying().catch(() => null) };
  }
  return cached.result;
}
