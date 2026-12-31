"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Two hanging plants in the page margins on wide screens. Decorative, so it loads after the page is idle. */
export function Garden() {
  const left = useRef<HTMLCanvasElement>(null);
  const right = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");

  useEffect(() => {
    if (admin) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let stop: (() => void) | undefined;
    let cancelled = false;
    let idle = 0;
    const start = () => {
      stop?.();
      stop = undefined;
      if (!wide.matches) return;
      const load = () => void import("./garden-engine").then(({ growGarden }) => {
        if (!cancelled && wide.matches && !stop && left.current && right.current) stop = growGarden(left.current, right.current);
      });
      idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 1500 }) : window.setTimeout(load, 300);
    };
    start();
    wide.addEventListener("change", start);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle);
      wide.removeEventListener("change", start);
      stop?.();
    };
  }, [admin]);

  // The plants rest in dithered grey and take colour on the side the pointer is near.
  useEffect(() => {
    if (admin) return;
    const near = (event: PointerEvent) => {
      for (const canvas of [left.current, right.current]) {
        if (!canvas) continue;
        const box = canvas.getBoundingClientRect();
        canvas.toggleAttribute("data-near", event.clientX >= box.left && event.clientX <= box.right);
      }
    };
    window.addEventListener("pointermove", near, { passive: true });
    return () => window.removeEventListener("pointermove", near);
  }, [admin]);

  if (admin) return null;
  return (
    <div className="studio-garden" aria-hidden="true">
      <canvas ref={left} data-side="left" />
      <canvas ref={right} data-side="right" />
    </div>
  );
}
