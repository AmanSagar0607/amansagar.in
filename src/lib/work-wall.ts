import type { AgentReadableData } from "@/components/agent-readable";
import type { ShowcaseComponentId } from "@/lib/component-showcase";

export type WallKind = "products" | "craft" | "writing" | "photos" | "note";
export type WallItem = {
  kind: WallKind;
  id: string;
  title: string;
  text?: string;
  /** A short description of what kind of thing it is. */
  label?: string;
  size?: "flagship";
  image?: string;
  imageDark?: string;
  href?: string;
  site?: string;
  source?: string;
  slug?: string;
  motion?: ShowcaseComponentId;
  agent?: AgentReadableData;
  /** A square product mark; the title's first letter is used without one. */
  icon?: string;
  stars?: number;
  year?: number;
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
