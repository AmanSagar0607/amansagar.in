"use client";

import { useEffect, useRef } from "react";

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const banks = [
  [-.15, .84, .25, .32], [.16, .76, .23, .28], [.46, .92, .29, .4],
  [.77, .72, .22, .3], [1.1, .87, .28, .38],
];

/** A small canvas paints drifting cloud banks with ordered dither, like the footer. */
export function CloudBannerBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, visible = true;
    let dark = document.documentElement.classList.contains("dark");
    let image: ImageData;
    function resize() {
      if (!canvas || !ctx) return;
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / 2));
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / 2));
      image = ctx.createImageData(canvas.width, canvas.height);
      paint(performance.now());
    }
    function paint(now: number) {
      if (!canvas || !image || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const t = reduced.matches ? 0 : now / 1000;
      const rgb = dark ? [174, 190, 207] : [88, 105, 123];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h;
        let density = 0;
        for (let layer = 0; layer < 3; layer++) {
          const drift = t * (.004 + layer * .002);
          let field = 0;
          for (const [cx, cy, rx, ry] of banks) {
            const dx = ((u - cx - drift + layer * .17 + 3) % 1.5) - .75;
            const dy = v - (cy - layer * .2 + Math.sin(t * .14 + cx * 7) * .035);
            const puff = Math.exp(-(dx * dx / (rx * rx) + dy * dy / (ry * ry)) * 2.5);
            field += puff;
          }
          const detail = Math.sin(u * 24 + t * .16 + layer) * Math.sin(v * 15 + u * 8 - t * .1) * .075;
          density += Math.max(0, field + detail - .18) * (.32 - layer * .065);
        }
        const fade = Math.min(1, v * 5) * Math.min(1, (1 - v) * 8);
        const tone = Math.min(.78, density * fade);
        const threshold = (bayer[(y & 3) * 4 + (x & 3)] + .5) / 16;
        const at = (y * w + x) * 4;
        image.data[at] = rgb[0]; image.data[at + 1] = rgb[1]; image.data[at + 2] = rgb[2];
        image.data[at + 3] = tone > threshold ? (dark ? 130 : 155) : 0;
      }
      ctx.putImageData(image, 0, 0);
    }
    function loop(now: number) {
      if (visible && !document.hidden && now - last > 65) { paint(now); last = now; }
      frame = requestAnimationFrame(loop);
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(() => { dark = document.documentElement.classList.contains("dark"); paint(performance.now()); });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); resizeObserver.disconnect(); themeObserver.disconnect(); observer.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="cloud-banner-dither" />;
}
