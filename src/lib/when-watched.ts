/**
 * Calls back when a small video should start and stop. With a mouse, that is while the pointer or keyboard is on `zone`.
 * Touch screens have no hover, so there it is while the video is on screen.
 */
export function whenWatched(video: HTMLElement, zone: Element, change: (watched: boolean) => void, threshold = 0.3): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const seen = new IntersectionObserver(([entry]) => change(entry.isIntersecting), { threshold });
    seen.observe(video);
    return () => seen.disconnect();
  }
  const events = new AbortController();
  const { signal } = events;
  const stop = () => { if (!zone.matches(":hover, :focus-within")) change(false); };
  zone.addEventListener("pointerenter", () => change(true), { signal });
  zone.addEventListener("pointerleave", stop, { signal });
  zone.addEventListener("focusin", () => { if (zone.querySelector(":focus-visible")) change(true); }, { signal });
  // The next element has not received focus yet.
  zone.addEventListener("focusout", () => setTimeout(stop), { signal });
  return () => events.abort();
}
