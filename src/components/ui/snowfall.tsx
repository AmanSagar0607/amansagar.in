"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { SnowOptions } from "@/lib/winter-theme";
import { cn } from "@/lib/utils";

// Winter snowfall, adapted from https://ritesh-xyz.vercel.app/
const AREA_PER_FLAKE = 22000;
const MAX_FLAKES = 45;
const CONTAINED_FLAKES = 16;
const SIZE = [8, 20] as const;
const FALL_SPEED = [16, 50] as const;
const SWAY = 12;
const LINE_WIDTH = 0.055;
const TEXT_PADDING = 10;
const ARMS = 6;
const COLORS = {
  light: { rgb: "118 146 184", strength: 0.62 },
  dark: { rgb: "214 226 242", strength: 0.68 },
};

type FlakeShape = { twigs: [distance: number, length: number][]; ring?: number };
type Rect = [left: number, top: number, right: number, bottom: number];

const SHAPES: FlakeShape[] = [
  { twigs: [[0.5, 0.3], [0.74, 0.22]] },
  { twigs: [[0.62, 0.34]], ring: 0.3 },
  { twigs: [[0.34, 0.24], [0.56, 0.3], [0.78, 0.18]] },
  { twigs: [[0.7, 0.3]], ring: 0.46 },
  { twigs: [[0.42, 0.36], [0.8, 0.16]], ring: 0.2 },
];

const mix = ([from, to]: readonly [number, number], amount: number) => from + (to - from) * amount;

function drawShape({ twigs, ring }: FlakeShape) {
  const path = new Path2D();
  const point = (radius: number, angle: number) => [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
  const step = (Math.PI * 2) / ARMS;
  for (let arm = 0; arm < ARMS; arm++) {
    const angle = arm * step;
    path.moveTo(0, 0);
    path.lineTo(...point(1, angle));
    for (const [distance, length] of twigs) {
      for (const side of [-1, 1]) {
        const [x, y] = point(distance, angle);
        const [dx, dy] = point(length, angle + side * step);
        path.moveTo(x, y);
        path.lineTo(x + dx, y + dy);
      }
    }
    if (ring) {
      path.moveTo(...point(ring, angle));
      path.lineTo(...point(ring, angle + step));
    }
  }
  return path;
}

/** Page-space boxes of text and icons, so flakes can fade out behind them. */
function measureContent(): Rect[] {
  const rects: Rect[] = [];
  const add = (rect: DOMRect) => {
    if (!rect.width) return;
    rects.push([
      rect.left - TEXT_PADDING,
      rect.top + scrollY - TEXT_PADDING,
      rect.right + TEXT_PADDING,
      rect.bottom + scrollY + TEXT_PADDING,
    ]);
  };
  document.querySelectorAll("main svg, footer svg").forEach((icon) => add(icon.getBoundingClientRect()));
  const range = document.createRange();
  document.querySelectorAll("main, footer").forEach((root) => {
    if (root.parentElement?.closest("main, footer")) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent?.trim() || node.parentElement?.closest("script, style")) continue;
      range.selectNodeContents(node);
      Array.from(range.getClientRects()).forEach(add);
    }
  });
  return rects;
}

/** Fills the viewport, or its positioned parent when contained. */
export function Snowfall({ speed = 100, amount = 100, size = 100, wind = 0, contained = false }: Partial<SnowOptions> & { contained?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  // Read on every frame so admin sliders apply without restarting the snow.
  const options = useRef({ speed, amount, size, wind });
  useEffect(() => { options.current = { speed, amount, size, wind }; }, [speed, amount, size, wind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const shapes = SHAPES.map(drawShape);
    const flakes: { x: number; y: number; near: number; turn: number; spin: number; show: number }[] = [];
    let content: Rect[] = [];
    let width = 0;
    let height = 0;
    let scale = 1;
    let frame = 0;
    let measureFrame = 0;
    let lastTime = performance.now();
    let lastScroll = scrollY;

    const measure = () => {
      if (!contained) content = measureContent();
      const nextScale = Math.min(devicePixelRatio || 1, 2);
      if (canvas.clientWidth === width && canvas.clientHeight === height && nextScale === scale) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      scale = nextScale;
      canvas.width = width * scale;
      canvas.height = height * scale;
      flakes.length = 0;
    };
    const matchAmount = (percent: number) => {
      const base = contained ? CONTAINED_FLAKES : Math.min(MAX_FLAKES, (width * height) / AREA_PER_FLAKE);
      const count = Math.round((base * percent) / 100);
      if (flakes.length > count) flakes.length = count;
      while (flakes.length < count) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          near: mix([0.3, 0.9], Math.random()),
          turn: Math.random() * Math.PI * 2,
          spin: Math.random() - 0.5,
          show: 0,
        });
      }
    };
    const scheduleMeasure = () => {
      cancelAnimationFrame(measureFrame);
      measureFrame = requestAnimationFrame(measure);
    };

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const seconds = Math.max(0, Math.min(0.05, (time - lastTime) / 1000));
      const scrolled = contained ? 0 : scrollY - lastScroll;
      const { speed, amount, size: sizePercent, wind } = options.current;
      matchAmount(amount);
      lastTime = time;
      lastScroll = scrollY;
      const { rgb, strength } = COLORS[document.documentElement.classList.contains("dark") ? "dark" : "light"];

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.lineCap = "round";

      flakes.forEach((flake, index) => {
        const size = Math.round((mix(SIZE, flake.near) * sizePercent) / 100);
        const radius = size / 2;
        flake.turn += seconds * 0.7;
        flake.x += (Math.sin(flake.turn) * SWAY + wind * mix([0.5, 1], flake.near)) * seconds;
        flake.y += ((mix(FALL_SPEED, flake.near) * speed) / 100) * seconds - scrolled * mix([0.35, 0.8], flake.near);

        if (flake.y > height + size) {
          flake.y = ((flake.y - height - size) % height) - size;
          flake.x = Math.random() * width;
        } else if (flake.y < -size) {
          flake.y = height + size + ((flake.y + size) % height);
        }
        if (flake.x > width + size) flake.x = -size;
        else if (flake.x < -size) flake.x = width + size;

        const pageY = flake.y + scrollY;
        const covered = content.some(([left, top, right, bottom]) =>
          pageY > top - radius && pageY < bottom + radius && flake.x > left - radius && flake.x < right + radius);
        flake.show = Math.min(1, Math.max(0, flake.show + (covered ? -5 : 2) * seconds));
        const alpha = flake.show * strength;
        if (alpha < 0.02) return;

        const angle = flake.turn * flake.spin;
        const cos = Math.cos(angle) * radius * scale;
        const sin = Math.sin(angle) * radius * scale;
        context.setTransform(cos, sin, -sin, cos, flake.x * scale, flake.y * scale);
        context.strokeStyle = `rgb(${rgb} / ${alpha.toFixed(2)})`;
        context.lineWidth = Math.max(LINE_WIDTH * 2, 1 / radius);
        context.stroke(shapes[index % shapes.length]);
      });
    };

    measure();
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(contained ? canvas : document.body);
    addEventListener("resize", scheduleMeasure);
    frame = requestAnimationFrame(draw);
    canvas.style.opacity = "1";

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      observer.disconnect();
      removeEventListener("resize", scheduleMeasure);
      canvas.style.opacity = "0";
    };
    // Restart on navigation so the text boxes match the new page.
  }, [pathname, contained]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-x-0 top-0 w-full opacity-0 transition-opacity duration-[1200ms] ease-out",
        contained ? "absolute h-full" : "fixed -z-1 h-lvh",
      )}
    />
  );
}
