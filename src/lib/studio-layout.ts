export type StudioLayout = "wall" | "simple";
export const studioLayoutCookie = "studio-layout";
export const studioLayoutEvent = "studio-layout-change";

export function parseStudioLayout(value?: string): StudioLayout {
  return value === "simple" ? "simple" : "wall";
}
