import type { AgentReadableData } from "@/components/agent-readable";
import type { ShowcaseComponentId } from "@/lib/component-showcase";
import type { ThumbnailId } from "@/lib/component-thumbnails";

export type WallKind = "products" | "craft" | "writing" | "photos" | "note";
export type WallItem = {
  kind: WallKind;
  id: string;
  title: string;
  text?: string;
  /** A short description of what kind of thing it is. */
  label?: string;
  size?: "flagship";
  /** Being built now. */
  building?: boolean;
  image?: string;
  imageDark?: string;
  href?: string;
  site?: string;
  source?: string;
  slug?: string;
  motion?: ShowcaseComponentId;
  /** A component from the library, shown working. */
  component?: ThumbnailId;
  agent?: AgentReadableData;
  /** A square product mark; the title's first letter is used without one. */
  icon?: string;
  stars?: number;
  year?: number;
  /** A film shown in place of the image, with its still frame. */
  video?: string;
  poster?: string;
  place?: string;
  tags?: string[];
  pinned?: boolean;
  sound?: boolean;
  width?: number;
  height?: number;
};

const rhythm: WallKind[] = ["products", "products", "products", "craft", "writing", "photos", "craft", "note", "writing", "craft", "photos", "writing", "craft"];

/** Products lead, then the other work alternates. The given order is kept within each kind. */
export function arrangeWall(items: WallItem[]): WallItem[] {
  const queues = new Map<WallKind, WallItem[]>();
  for (const item of items) queues.set(item.kind, [...(queues.get(item.kind) ?? []), item]);
  const wall: WallItem[] = [];
  for (let step = 0; wall.length < items.length; step++) {
    const next = queues.get(rhythm[step % rhythm.length])?.shift();
    if (next) wall.push(next);
  }
  return wall;
}

/** The Index keeps to the work itself, so its covers match. Writing, photos and the note stay off it. */
const indexLimits: Partial<Record<WallKind, number>> = { craft: 6, writing: 0, photos: 0, note: 0 };

/** Every product and the first few design pieces, in the given order. */
export function selectForIndex(items: WallItem[]): WallItem[] {
  const seen = new Map<WallKind, number>();
  return items.filter(({ kind }) => {
    const count = (seen.get(kind) ?? 0) + 1;
    seen.set(kind, count);
    return count <= (indexLimits[kind] ?? Infinity);
  });
}
