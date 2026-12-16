export type Activity = {
  clock: boolean;
  timezone: string;
  building: boolean;
  reactive: boolean;
  music: "off" | "pick" | "live";
  pick: string;
  url: string;
};

export const defaultActivity: Activity = {
  clock: true, timezone: "Asia/Kolkata", building: true, reactive: true,
  music: "off", pick: "", url: "",
};

export function isPinnedAudioUrl(value: unknown): value is string {
  return typeof value === "string" && /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/v\d+\/Aman-Portfolio-Audio\/[\w-]+\.(mp3|m4a|ogg|wav)$/.test(value);
}

export function validateActivity(input: unknown): Activity {
  if (input === undefined) return defaultActivity;
  if (!input || typeof input !== "object") throw new Error("Invalid activity settings.");
  const { clock, timezone, building, reactive, music, pick, url } = input as Activity;
  if (typeof clock !== "boolean" || typeof building !== "boolean" || typeof reactive !== "boolean" ||
      !["off", "pick", "live"].includes(music) || typeof pick !== "string" || pick.length > 100 ||
      typeof url !== "string" || url.length > 500 || typeof timezone !== "string" || timezone.length > 80)
    throw new Error("Invalid activity settings.");
  try { new Intl.DateTimeFormat("en", { timeZone: timezone }); }
  catch { throw new Error("Use a time zone such as Asia/Kolkata."); }
  const cleanUrl = url.trim().split("?")[0];
  if (cleanUrl && !isPinnedAudioUrl(cleanUrl) && !/^https:\/\/open\.spotify\.com\/(track|playlist|album)\/[A-Za-z0-9]+$/.test(cleanUrl))
    throw new Error("Paste a Spotify link or upload an audio file.");
  if (music === "pick" && (!cleanUrl || !pick.trim())) throw new Error("Add a title and link for the Spotify pick.");
  return { clock, timezone, building, reactive, music, pick: pick.trim(), url: cleanUrl };
}

export type Track = { title: string; artist: string; url: string; explicit: boolean };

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
