/** "focus" is the single-column page; "wall" is the earlier column and tile wall. */
export type StudioLayout = "focus" | "wall";
export const studioLayoutCookie = "studio-layout";
export const studioLayoutEvent = "studio-layout-change";

export function parseStudioLayout(value?: string): StudioLayout {
  return value === "focus" ? "focus" : "wall";
}
