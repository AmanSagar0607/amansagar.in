export const widgetLabels = {
  resume: "Résumé",
  focus: "Focus", current: "Current role", location: "Location", availability: "Availability",
  ideas: "Ideas banner",
  music: "Music", folder: "Library", bio: "Bio", "film-strip": "Film Strip",
  polaroid: "Polaroid", playlist: "Playlist", stack: "Stack", notepad: "Notepad",
  contact: "Work together", "latest-post": "Latest post", memes: "Meme GIFs",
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

export function validateWidgetOrder(input: unknown): WidgetId[] {
  if (input === undefined) return [];
  if (!Array.isArray(input) || input.length > Object.keys(widgetLabels).length ||
    input.some(id => typeof id !== "string" || !Object.hasOwn(widgetLabels, id)) ||
    new Set(input).size !== input.length) throw new Error("Invalid widget order.");
  return input as WidgetId[];
}