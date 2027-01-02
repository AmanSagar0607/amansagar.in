"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { resized } from "@/lib/photo-gallery";
import type { WallItem } from "@/lib/work-wall";
import { WorkViewer, type ViewerHandle } from "./work-viewer";

const GAP = 10;
const wide = "(min-width: 1280px)";

function useColumns() {
  return useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(wide);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => (window.matchMedia(wide).matches ? 3 : 2),
    () => 3,
  );
}

/** Height over width, kept within reason so one tall screenshot cannot fill a column. A pinned one is twice as wide, so it is held shorter. */
const shapeOf = ({ width, height }: { width?: number; height?: number }, pinned?: boolean) =>
  Math.min(pinned ? 1.1 : 1.9, Math.max(pinned ? 0.4 : 0.5, width && height ? height / width : pinned ? 0.6 : 1.25));

/**
 * Puts each photo in the shortest column, so the newest stay along the top. Pinned ones cover two columns.
 * Positions are kept as column widths plus gaps, because the page width is only known to CSS.
 */
export function placePhotos(photos: { shape: number; pinned?: boolean }[], columns: number) {
  const filled = Array.from({ length: columns }, () => ({ height: 0, gaps: 0 }));
  // A gap is about a thirtieth of a column. It only matters when two columns are nearly level.
  const depth = ({ height, gaps }: { height: number; gaps: number }) => height + gaps / 30;
  const deepest = (some: typeof filled) => some.reduce((best, next) => (depth(next) > depth(best) ? next : best));
  const spots = photos.map(({ shape, pinned }) => {
    const span = pinned ? Math.min(2, columns) : 1;
    let column = 0;
    let top = deepest(filled.slice(0, span));
    for (let next = 1; next + span <= columns; next++) {
      const level = deepest(filled.slice(next, next + span));
      if (depth(level) < depth(top) - 0.01) [column, top] = [next, level];
    }
    const spot = { column, span, above: top.height, gaps: top.gaps, shape };
    // A wide photo also covers the gap between its columns.
    const end = { height: top.height + shape * span, gaps: top.gaps + shape * (span - 1) + 1 };
    filled.fill(end, column, column + span);
    return spot;
  });
  const end = deepest(filled);
  return { spots, height: end.height, gaps: Math.max(0, end.gaps - 1) };
}

/** Tags in order of how often they are used. */
export function countTags(items: Pick<WallItem, "tags">[]) {
  const tags = new Map<string, { label: string; count: number }>();
  for (const label of items.flatMap((item) => item.tags ?? [])) {
    const key = label.toLowerCase();
    tags.set(key, { label: tags.get(key)?.label ?? label, count: (tags.get(key)?.count ?? 0) + 1 });
  }
  return [...tags].map(([key, tag]) => ({ key, ...tag })).sort((a, b) => b.count - a.count);
}

export function PhotoWall({ items }: { items: WallItem[] }) {
  const viewer = useRef<ViewerHandle>(null);
  const columns = useColumns();
  const [tag, setTag] = useState("");
  const [measured, setMeasured] = useState<Record<string, { width: number; height: number }>>({});
  const tags = countTags(items);
  const shown = tag ? items.filter((item) => item.tags?.some((label) => label.toLowerCase() === tag)) : items;
  const wall = placePhotos(shown.map((item) => ({ pinned: item.pinned, shape: shapeOf(item.width ? item : measured[item.id] ?? item, item.pinned) })), columns);

  return <>
    {tags.length > 0 && <div role="group" aria-label="Filter photos" className="photo-tags">
      {[{ key: "", label: "Recent" }, ...tags].map(({ key, label }) => (
        <button key={key} type="button" aria-pressed={tag === key} data-ui-sound="activate" onClick={() => setTag(key)}>{label}</button>
      ))}
    </div>}
    <div className="studio-wall-frame">
      <ul className="photo-wall" key={tag} style={{
        "--photo-width": `calc((100cqw - ${GAP * (columns - 1)}px) / ${columns})`,
        height: `calc(${wall.height} * var(--photo-width) + ${wall.gaps * GAP}px)`,
      } as CSSProperties}>
        {shown.map((item, index) => {
          const { column, span, above, gaps, shape } = wall.spots[index];
          const width = `(${span} * var(--photo-width) + ${(span - 1) * GAP}px)`;
          const name = item.title || item.place || (item.video ? "Untitled video" : "Untitled photo");
          return <li key={item.id} style={{
            left: `calc(${column} * (var(--photo-width) + ${GAP}px))`,
            top: `calc(${above} * var(--photo-width) + ${gaps * GAP}px)`,
            width: `calc${width}`, height: `calc(${shape} * ${width})`,
          }}>
            <button type="button" data-tile={item.id} aria-haspopup="dialog" aria-label={`View ${item.video ? "video" : "photo"}: ${name}`}
              onClick={() => viewer.current?.open(index, shown)}>
              <span className="studio-media" data-kind="photos">
                <Picture item={item} priority={index < columns} onSize={item.width ? undefined : (width, height) =>
                  setMeasured((current) => (current[item.id] ? current : { ...current, [item.id]: { width, height } }))} />
              </span>
              {(item.title || item.place) && <span className="photo-caption" aria-hidden="true">
                {item.title && <strong>{item.title}</strong>}
                {item.place && <span>{item.place}</span>}
              </span>}
            </button>
          </li>;
        })}
      </ul>
    </div>
    <WorkViewer ref={viewer} />
  </>;
}

type PictureProps = { item: WallItem; priority: boolean; onSize?: (width: number, height: number) => void };

function Picture({ item, priority, onSize }: PictureProps) {
  if (item.video) return <Clip url={item.video} size={item.pinned ? 1280 : 720} poster={item.image!} onSize={onSize} />;
  const image = item.image!;
  const loaded = (event: { currentTarget: HTMLImageElement }) => onSize?.(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight);
  // Next.js passes GIFs through at full size, so Cloudinary makes the smaller animated copy.
  if (/\.gif$/i.test(image)) {
    // eslint-disable-next-line @next/next/no-img-element -- See above.
    return <img src={resized(image, `w_${item.pinned ? 1200 : 600},c_limit,q_auto,f_auto`)} alt="" loading={priority ? "eager" : "lazy"} onLoad={loaded} />;
  }
  return <Image src={image} alt="" fill priority={priority} sizes={item.pinned ? "(min-width: 1280px) 600px, 92vw" : "(min-width: 1280px) 300px, 46vw"} onLoad={loaded} />;
}

/** Plays silently while it is on screen, unless the visitor prefers less motion. */
function Clip({ url, size, poster, onSize }: { url: string; size: number; poster: string; onSize?: PictureProps["onSize"] }) {
  const video = useRef<HTMLVideoElement>(null);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const clip = video.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void clip.play().catch(() => {});
      else clip.pause();
    }, { threshold: 0.35 });
    seen.observe(clip);
    return () => seen.disconnect();
  }, [full]);

  return <>
    {/* Cloudinary cannot shrink very large files on request, so those fall back to the original. */}
    <video ref={video} src={full ? url : resized(url, `w_${size},c_limit,q_auto`)} poster={poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
      onError={() => setFull(true)} onLoadedMetadata={(event) => onSize?.(event.currentTarget.videoWidth, event.currentTarget.videoHeight)} />
    <svg className="photo-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg>
  </>;
}
