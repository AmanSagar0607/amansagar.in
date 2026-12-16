export type Activity = {
  clock: boolean;
  timezone: string;
  building: boolean;
  reactive: boolean;
  music: "hidden" | "pick" | "live" | "apple-live";
  pick: string;
  url: string;
  playlistUrl?: string;
  playlistTracks?: string;
};

export const defaultActivity: Activity = {
  clock: true, timezone: "Asia/Kolkata", building: true, reactive: true,
  music: "apple-live", pick: "", url: "",
};

export function isPinnedAudioUrl(value: unknown): value is string {
  return typeof value === "string" && /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/v\d+\/Aman-Portfolio-Audio\/[\w-]+\.(mp3|m4a|ogg|wav)$/.test(value);
}

export function musicEmbed(url: string) {
  const spotify = /^https:\/\/open\.spotify\.com\/(track|playlist|album)\/[A-Za-z0-9]+$/.exec(url);
  if (spotify) return {
    provider: "Spotify",
    src: url.replace("open.spotify.com/", "open.spotify.com/embed/"),
    height: spotify[1] === "track" ? 152 : 352,
  };
  const apple = /^https:\/\/music\.apple\.com\/[a-z]{2}\/(song|album|playlist)\/(?:[^/?#]+\/)?(?:\d+|pl\.[\w-]+)(?:\?i=\d+)?$/.exec(url);
  if (apple) return {
    provider: "Apple Music",
    src: url.replace("music.apple.com/", "embed.music.apple.com/"),
    height: apple[1] === "song" || url.includes("?i=") ? 175 : 450,
  };
  return null;
}

export function validateActivity(input: unknown): Activity {
  if (input === undefined) return defaultActivity;
  if (!input || typeof input !== "object") throw new Error("Invalid activity settings.");
  const { clock, timezone, building, reactive, pick, url, playlistUrl, playlistTracks } = input as Activity;
  const storedMusic = (input as { music?: unknown }).music;
  // Enable the owner's new live feed for the previous default.
  const music = storedMusic === "off" ? "apple-live" : storedMusic;
  if (typeof clock !== "boolean" || typeof building !== "boolean" || typeof reactive !== "boolean" ||
      (music !== "hidden" && music !== "pick" && music !== "live" && music !== "apple-live") ||
      typeof pick !== "string" || pick.length > 100 ||
      typeof url !== "string" || url.length > 500 || typeof timezone !== "string" || timezone.length > 80)
    throw new Error("Invalid activity settings.");
  try { new Intl.DateTimeFormat("en", { timeZone: timezone }); }
  catch { throw new Error("Use a time zone such as Asia/Kolkata."); }
  const [path, query] = url.trim().split("?", 2);
  const songId = path.startsWith("https://music.apple.com/") ? new URLSearchParams(query).get("i") : null;
  const cleanUrl = songId && /^\d+$/.test(songId) ? `${path}?i=${songId}` : path;
  if (cleanUrl && !isPinnedAudioUrl(cleanUrl) && !musicEmbed(cleanUrl))
    throw new Error("Paste an Apple Music or Spotify link, or upload an audio file.");
  if (music === "pick" && (!cleanUrl || !pick.trim())) throw new Error("Add a title and link for the music pick.");
  if (playlistUrl !== undefined && (typeof playlistUrl !== "string" || playlistUrl.length > 500))
    throw new Error("Use a valid Apple Music or Spotify playlist link.");
  const playlist = playlistUrl?.trim().split("?")[0];
  if (playlist && !/^https:\/\/(?:music\.apple\.com\/[a-z]{2}|open\.spotify\.com)\/playlist\//.test(playlist))
    throw new Error("Use an Apple Music or Spotify playlist link.");
  if (playlist && !musicEmbed(playlist))
    throw new Error("Use an Apple Music or Spotify playlist link.");
  if (playlistTracks !== undefined && (typeof playlistTracks !== "string" || playlistTracks.length > 6000 ||
    playlistTracks.split("\n").filter((row) => row.trim()).length > 40))
    throw new Error("Enter up to 40 playlist tracks.");
  return { clock, timezone, building, reactive, music, pick: pick.trim(), url: cleanUrl,
    ...(playlist && { playlistUrl: playlist }), ...(playlistTracks !== undefined && { playlistTracks: playlistTracks.trim() }) };
}

export type Track = { title: string; artist: string; url: string; explicit: boolean; provider?: "Apple Music"; artwork?: string };

export function publicTrack(playback: {
  is_playing?: boolean; currently_playing_type?: string;
  item?: { id?: string; name?: string; is_local?: boolean; explicit?: boolean; artists?: { name: string }[] } | null;
}): Track | null {
  const song = playback.item;
  if (!playback.is_playing || playback.currently_playing_type !== "track" || !song?.name ||
      song.is_local || !song.id || !/^[a-zA-Z0-9]{22}$/.test(song.id) || !song.artists?.length) return null;
  return { title: song.name, artist: song.artists.map(a => a.name).join(", "),
    url: "https://open.spotify.com/track/" + song.id, explicit: !!song.explicit };
}
