export const widgetLabels = {
  polaroid: "Polaroid", "film-strip": "Film Strip",
  bio: "Bio", music: "Music", stack: "Stack", folder: "Library", playlist: "Playlist",
  notepad: "Notepad", "latest-post": "Latest post", memes: "Meme GIFs",
  github: "GitHub activity", grid: "Ribbon reveal", voice: "Voice note",
} as const;
export type WidgetId = keyof typeof widgetLabels;
export type WidgetLayout = Partial<Record<WidgetId, "left" | "right" | "hidden">>;
export function validateWidgetLayout(input: unknown): WidgetLayout {
  if (input === undefined) return {};
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid widget layout.");
  const result: WidgetLayout = {};
  for (const [id, side] of Object.entries(input)) {
    if (!Object.hasOwn(widgetLabels, id) || !["left", "right", "hidden"].includes(side))
      throw new Error("Choose Left, Right or Hidden for each widget.");
    result[id as WidgetId] = side;
  }
  return result;
}
