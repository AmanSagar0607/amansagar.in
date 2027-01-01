export type AdminStory = {
  id: string;
  mediaUrl: string;
  title: string;
  description?: string;
  link?: string;
  songUrl?: string;
  visible: boolean;
};

export const maxStories = 30;

/** Uploads go to Cloudinary: pictures under image/upload, videos and songs under video/upload. */
const picture = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./%-]+$/;
const clip = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/[\w./%-]+\.(mp4|webm)$/;
const song = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/[\w./%-]+\.(mp3|m4a|ogg|wav)$/;

export function validateStories(input: unknown): AdminStory[] {
  if (!Array.isArray(input) || input.length > maxStories) throw new Error(`Add up to ${maxStories} stories.`);
  const ids = new Set<string>();
  return input.map((entry: Partial<AdminStory> | null) => {
    const { id, mediaUrl, title, description = "", link = "", songUrl = "", visible } = entry ?? {};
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
    return {
      id, mediaUrl, title: title.trim(), visible,
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(link.trim() ? { link: link.trim() } : {}),
      ...(songUrl ? { songUrl } : {}),
    };
  });
}
