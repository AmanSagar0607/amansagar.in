"use client";

import dynamic from "next/dynamic";
import { startTransition, useEffect, useRef, useState } from "react";
import { thumbnailSizes, type ThumbnailId } from "@/lib/component-thumbnails";
import { whenIdle } from "@/lib/when-idle";

const ComponentThumbnail = dynamic(() => import("@/components/component-thumbnail"), { ssr: false });

/** A working component, scaled to fit its tile. It loads just before it scrolls into view. */
export function ComponentTile({ id }: { id: ThumbnailId }) {
  const frame = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState<number>();
  const [width] = thumbnailSizes[id];

  useEffect(() => {
    let cancel = () => {};
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      // A screenful starting together would hold up the next click.
      cancel = whenIdle(() => startTransition(() => setNear(true)));
    }, { rootMargin: "200px" });
    watcher.observe(frame.current!);
    return () => { watcher.disconnect(); cancel(); };
  }, []);

  useEffect(() => {
    if (!near) return;
    const [outer, inner] = [frame.current!, body.current!];
    const fit = () => {
      if (inner.offsetHeight) setScale(Math.min(outer.clientWidth / width, outer.clientHeight / inner.offsetHeight, 1));
    };
    const sizes = new ResizeObserver(fit);
    sizes.observe(outer);
    sizes.observe(inner);
    return () => sizes.disconnect();
  }, [near, width]);

  // The tile itself is the link, so nothing inside it can be used.
  return <span ref={frame} className="component-tile" aria-hidden="true" inert>
    <span ref={body} data-thumbnail={id} style={{ width, scale, opacity: scale ? 1 : 0 }}>{near && <ComponentThumbnail id={id} />}</span>
  </span>;
}
