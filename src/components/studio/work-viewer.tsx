"use client";

import Link from "next/link";
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { WallItem } from "@/lib/work-wall";

export type ViewerHandle = { open: (index: number, items: WallItem[]) => void };
const ease = "cubic-bezier(.22,1,.36,1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const tileOf = (item?: WallItem) => item && document.querySelector<HTMLElement>(`[data-tile="${CSS.escape(item.id)}"]`);

/** A native modal dialog: the browser provides the focus trap, Escape and an inert page. */
export const WorkViewer = forwardRef<ViewerHandle>(function WorkViewer(_, ref) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<WallItem[]>([]);
  const [index, setIndex] = useState(-1);
  const step = useRef(0);
  const closing = useRef(false);
  const item = items[index];

  useImperativeHandle(ref, () => ({
    open(next, list) { step.current = 0; setItems(list); setIndex(next); },
  }), []);

  /** Moves the frame between its own place and the tile it came from. */
  function grow(reverse: boolean) {
    const from = tileOf(item)?.querySelector(".studio-media")?.getBoundingClientRect();
    const to = frame.current?.getBoundingClientRect();
    if (!from || !to || !to.width || still()) return;
    const start = { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` };
    const end = { transform: "none" };
    return frame.current!.animate(reverse ? [end, start] : [start, end], { duration: reverse ? 300 : 420, easing: ease, fill: reverse ? "forwards" : "none" });
  }

  useLayoutEffect(() => {
    if (!item) return;
    if (!dialog.current!.open) {
      closing.current = false;
      dialog.current!.showModal();
      grow(false);
    } else if (step.current && !still()) {
      frame.current!.animate([{ transform: `translateX(${step.current * 72}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, easing: ease });
    }
    // Each work animates once, when it is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-viewer-open", Boolean(item));
    return () => document.documentElement.removeAttribute("data-viewer-open");
  }, [item]);

  function move(direction: number) {
    if (items.length < 2) return;
    step.current = direction;
    setIndex((index + direction + items.length) % items.length);
  }
  async function close() {
    if (closing.current) return;
    closing.current = true;
    dialog.current!.dataset.closing = "";
    const motion = grow(true);
    await motion?.finished.catch(() => {});
    delete dialog.current?.dataset.closing;
    dialog.current?.close();
    motion?.cancel();
    const tile = tileOf(item);
    setIndex(-1);
    tile?.focus({ preventScroll: true });
  }

  return (
    <dialog ref={dialog} className="studio-viewer" aria-label={item && (item.title || item.place || "Photo")}
      onCancel={(event) => { event.preventDefault(); void close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) void close(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
      {item && <>
        <div ref={frame} className="studio-viewer-frame" data-kind={item.kind}>
          {item.video ? <video key={item.id} src={item.video} poster={item.poster ?? item.image} muted={item.kind !== "photos"} controls autoPlay={!still()} loop playsInline aria-label={item.title || "Video"} />
          /* eslint-disable-next-line @next/next/no-img-element -- The viewer needs the image's own proportions. */
          : <img key={item.id} src={item.image} alt={item.kind === "photos" ? item.title || "Photo" : `${item.title} screenshot`} />}
        </div>
        <div className="studio-viewer-info" aria-live="polite">
          <div>
            {item.title && <h2>{item.title}</h2>}
            {item.place && <p className="studio-viewer-place">{item.place}</p>}
            {item.text && <p>{item.text}</p>}
          </div>
          {item.href && <p className="studio-viewer-links">
            {item.source && <a href={item.source} target="_blank" rel="noopener noreferrer">Source</a>}
            {item.site && item.href.startsWith("/") && <Link href={item.href}>Read about it</Link>}
            {item.site ? <a className="studio-visit" href={item.site} target="_blank" rel="noopener noreferrer">Visit<Arrow d="M8 16 16.5 7.5M9 7h8v8" /></a>
              : <Link className="studio-visit" href={item.href}>Visit<Arrow d="M5 12h13m-5-5 5 5-5 5" /></Link>}
          </p>}
        </div>
        <div className="studio-viewer-controls">
          {items.length > 1 && <>
            <button type="button" aria-label="Previous" onClick={() => move(-1)}><Arrow d="m14 6-6 6 6 6" /></button>
            <span>{index + 1} / {items.length}</span>
            <button type="button" aria-label="Next" onClick={() => move(1)}><Arrow d="m10 6 6 6-6 6" /></button>
          </>}
          <button type="button" aria-label="Close" onClick={() => void close()}><Arrow d="m7 7 10 10M17 7 7 17" /></button>
        </div>
      </>}
    </dialog>
  );
});

function Arrow({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}
