import { animateChange } from "@/lib/after-paint";

/** In the studio design, the new theme spreads as a circle from the control. */
export function revealTheme(apply: () => void, origin?: HTMLElement) {
  const root = document.documentElement;
  if (root.dataset.design !== "studio" || !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }
  const box = origin?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : window.innerWidth;
  const y = box ? box.top + box.height / 2 : 0;
  root.style.setProperty("--reveal-x", `${x}px`);
  root.style.setProperty("--reveal-y", `${y}px`);
  root.style.setProperty("--reveal-r", `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`);
  animateChange("themeReveal", "", apply);
}
