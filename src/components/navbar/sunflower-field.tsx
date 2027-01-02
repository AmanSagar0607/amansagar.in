"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { drawSunflower } from "../studio/sunflower";
import styles from "./footer.module.css";

type Point = { x: number; y: number };
type Flower = Point & { planted?: number };

export function SunflowerField() {
  const home = usePathname() === "/";
  const field = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plant = useRef<(point?: Point) => void>(() => {});

  useEffect(() => {
    const button = field.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!button || !surface || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const planted: Flower[] = [];
    const wild: Flower[] = Array.from({ length: 21 }, (_, index) => ({
      x: ((index * 0.618 + 0.09) % 1),
      y: 0.49 + ((index * 0.397) % 1) * 0.49,
    })).sort((a, b) => a.y - b.y);
    const grass = ["#233b23", "#365531", "#4c6c36", "#648140", "#304b2c"];
    let width = 0;
    let height = 0;
    let pointer: Point | undefined;
    let strength = 0;
    let active = false;
    let frame = 0;
    let lastFrame = 0;

    function draw(now: number) {
      frame = 0;
      if (!context || !width || !height) return;
      const elapsed = Math.min(50, now - lastFrame);
      lastFrame = now;
      strength = reduced.matches ? 0 : active ? 1 : strength * Math.exp(-elapsed / 125);
      const bend = (x: number, y: number) => {
        if (!pointer || strength < 0.01) return 0;
        const distance = Math.hypot(x - pointer.x, (y - pointer.y) * 0.75);
        return (x < pointer.x ? -1 : 1) * 23 * strength * Math.max(0, 1 - distance / 105) ** 2;
      };
      context.clearRect(0, 0, width, height);

      for (let layer = 0; layer < 5; layer++) {
        const base = height * (0.49 + layer * 0.14);
        context.fillStyle = grass[layer];
        context.beginPath();
        context.moveTo(0, height);
        for (let x = 0; x <= width + 7; x += 7) {
          const ridge = Math.sin(x * 0.018 + layer * 2) * 7 + Math.sin(x * 0.006 + layer) * 13;
          const blade = 9 + ((x * 37 + layer * 19) % 29);
          const y = base + ridge;
          const lean = bend(x, y - blade);
          context.lineTo(x, y);
          context.quadraticCurveTo(x + 1, y - blade * 0.6, x + 4 + lean, y - blade);
          context.quadraticCurveTo(x + 5 + lean * 0.5, y - blade * 0.5, x + 7, y);
        }
        context.lineTo(width, height);
        context.fill();
      }

      for (const flower of [...wild, ...planted].sort((a, b) => a.y - b.y)) {
        const x = flower.x * width;
        const y = flower.y * height;
        const progress = flower.planted === undefined || reduced.matches
          ? 1 : Math.min(1, Math.max(0, (now - flower.planted) / 480));
        const size = Math.min(1, width / 550) * (0.55 + flower.y * 0.55);
        const stem = (18 + size * 41) * progress;
        const head = x + bend(x, y - stem) * 0.75;
        context.strokeStyle = "#76934b";
        context.lineWidth = 2.25 * size;
        context.beginPath();
        context.moveTo(x, y);
        context.quadraticCurveTo(x, y - stem * 0.7, head, y - stem);
        context.stroke();

        context.fillStyle = "#648440";
        for (const side of [-1, 1]) {
          const leafY = y - stem * (side > 0 ? 0.49 : 0.32);
          context.beginPath();
          context.moveTo(x, leafY);
          context.quadraticCurveTo(x + side * stem * 0.18, leafY - stem * 0.24, x + side * stem * 0.35, leafY - stem * 0.16);
          context.quadraticCurveTo(x + side * stem * 0.28, leafY + 3, x, leafY);
          context.fill();
        }

        context.save();
        context.translate(head, y - stem);
        drawSunflower(context, 18 * size * progress);
        context.restore();
      }
      if ((!active && strength > 0.01) || (!reduced.matches && planted.some((flower) => now - (flower.planted ?? 0) < 480))) {
        schedule();
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!button || !surface || !context) return;
      ({ width, height } = button.getBoundingClientRect());
      const density = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(width * density);
      surface.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      schedule();
    }

    function move(event: PointerEvent) {
      if (!button || reduced.matches || event.pointerType === "touch") return;
      const rect = button.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      active = true;
      schedule();
    }

    function leave() {
      active = false;
      schedule();
    }

    plant.current = (point) => {
      if (!button || !width || !height) return;
      const rect = button.getBoundingClientRect();
      const x = point ? (point.x - rect.left) / width : 0.23 + ((planted.length * 0.618) % 1) * 0.54;
      const y = point ? (point.y - rect.top) / height : 0.82;
      if (planted.length === 24) planted.shift();
      planted.push({
        x: Math.max(0.035, Math.min(0.965, x)),
        y: Math.max(0.55, Math.min(0.97, y)),
        planted: performance.now(),
      });
      schedule();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(button);
    button.addEventListener("pointermove", move);
    button.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", leave);
    resize();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", leave);
      plant.current = () => {};
    };
  }, [home]);

  if (!home) return null;
  return (
    <button
      ref={field}
      type="button"
      className={styles.field}
      data-sunflower-field
      aria-label="Plant a sunflower"
      onClick={(event) => plant.current(event.detail ? { x: event.clientX, y: event.clientY } : undefined)}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <span className={styles.fieldHint} aria-hidden="true">Plant a sunflower</span>
    </button>
  );
}
