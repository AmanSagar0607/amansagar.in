export type AdminStory = {
  id: string;
  mediaUrl: string;
  title: string;
  description?: string;
  link?: string;
  songUrl?: string;
  /** The part of the song that plays, in seconds. Both are set, or neither. */
  songStart?: number;
  songEnd?: number;
  /** Shown beside the story, such as "Song, Artist". */
  songTitle?: string;
  /** Show the whole picture with space around it, instead of filling the screen. */
  whole?: boolean;
  visible: boolean;
  /** When it stops showing. Absent means it stays. */
  expiresAt?: string;
};

export const maxStories = 30;

/** Seconds of a song that a story can play. */
export const clipLimits = { min: 5, max: 90 };
export const defaultClip = 15;
/** The lengths offered in the song picker. */
export const clipLengths = [5, 10, 15, 20, 30, 45, 60, 90];
export const replyLimits = { text: 280, name: 40 };

export const storyLifetimes = [
  { hours: 24, label: "24 hours" },
  { hours: 72, label: "3 days" },
  { hours: 168, label: "1 week" },
  { hours: 720, label: "1 month" },
] as const;

export const storyExpiry = (hours: number, now = Date.now()) => new Date(now + hours * 3_600_000).toISOString();

export const isStoryLive = (story: AdminStory, now = Date.now()) =>
  story.visible && (!story.expiresAt || Date.parse(story.expiresAt) > now);

/** Uploads go to Cloudinary: pictures under image/upload, videos and songs under video/upload. */
const picture = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./%-]+$/;
const clip = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/[\w./%-]+\.(mp4|webm)$/;
const song = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/[\w./%-]+\.(mp3|m4a|ogg|wav)$/;

export function validateStories(input: unknown): AdminStory[] {
  if (!Array.isArray(input) || input.length > maxStories) throw new Error(`Add up to ${maxStories} stories.`);
  const ids = new Set<string>();
  return input.map((entry: Partial<AdminStory> | null) => {
    const { id, mediaUrl, title, description = "", link = "", songUrl = "", songStart, songEnd, songTitle = "", whole, visible, expiresAt = "" } = entry ?? {};
    if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id) || ids.has(id) || typeof visible !== "boolean")
      throw new Error("Invalid story.");
    ids.add(id);
    if (typeof mediaUrl !== "string" || mediaUrl.length > 500 || !(picture.test(mediaUrl) || clip.test(mediaUrl)))
      throw new Error("Upload a picture or video for every story.");
    if (typeof title !== "string" || !title.trim() || title.length > 80) throw new Error("Every story needs a name of up to 80 characters.");
    if (typeof description !== "string" || description.length > 300) throw new Error("Keep a story description under 300 characters.");
    if (typeof link !== "string" || link.length > 500 || (link.trim() && !/^(https:\/\/\S+|\/(?!\/)\S*)$/.test(link.trim())))
      throw new Error("A story link starts with https:// or a single /.");
    if (typeof songUrl !== "string" || songUrl.length > 500 || (songUrl && !song.test(songUrl))) throw new Error("Upload the song as MP3, M4A, OGG or WAV.");
    if (whole !== undefined && typeof whole !== "boolean") throw new Error("Invalid story.");
    if (typeof songTitle !== "string" || songTitle.length > 80) throw new Error("Keep a song name under 80 characters.");
    const clipped = Boolean(songUrl) && (songStart !== undefined || songEnd !== undefined);
    if (clipped && !(Number.isFinite(songStart) && Number.isFinite(songEnd) && songStart! >= 0 && songEnd! > songStart! && songEnd! <= 7200 && songEnd! - songStart! <= clipLimits.max))
      throw new Error(`Choose up to ${clipLimits.max} seconds of the song.`);
    if (typeof expiresAt !== "string" || expiresAt.length > 40 || (expiresAt && !Number.isFinite(Date.parse(expiresAt))))
      throw new Error("Choose how long a story shows.");
    return {
      id, mediaUrl, title: title.trim(), visible,
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(whole ? { whole } : {}),
      ...(link.trim() ? { link: link.trim() } : {}),
      ...(songUrl ? { songUrl } : {}),
      ...(songUrl && songTitle.trim() ? { songTitle: songTitle.trim() } : {}),
      ...(clipped ? { songStart, songEnd } : {}),
      ...(expiresAt ? { expiresAt } : {}),
    };
  });
}
