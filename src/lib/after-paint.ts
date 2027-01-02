import { flushSync } from "react-dom";

/** Runs work once the browser has shown the result of a click, so slow work does not hold the response back. */
export function afterPaint(work: () => void) {
  // A hidden page draws no frames, so it does not wait for one.
  if (document.hidden) return void setTimeout(work);
  requestAnimationFrame(() => setTimeout(work));
}

/**
 * Animates a change to the page. Painting stops while the browser takes its pictures, so the click is shown first.
 * `name` is set on the page while it runs, for the styles that go with it.
 */
export function animateChange(name: "viewSwitch" | "layoutSwitch" | "themeReveal", value: string, change: () => void) {
  const root = document.documentElement;
  afterPaint(() => {
    root.dataset[name] = value;
    document.startViewTransition(() => flushSync(change)).finished.finally(() => { delete root.dataset[name]; });
  });
}
