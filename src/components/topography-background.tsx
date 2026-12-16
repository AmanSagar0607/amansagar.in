"use client";

import { useEffect, useRef } from "react";
import styles from "./topography-background.module.css";

function elevation(x: number, y: number) {
  const ridge = (cx: number, cy: number, rx: number, ry: number) =>
    Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  return (
    1.05 * ridge(-0.04, 0.74, 0.25, 0.27) +
    0.66 * ridge(0.23, 0.99, 0.21, 0.22) +
    1.12 * ridge(0.94, 0.45, 0.23, 0.24) +
    0.58 * ridge(1.06, 0.19, 0.18, 0.22) +
    0.07 * Math.sin(x * 43 + y * 28) +
    0.04 * Math.cos(x * 71 - y * 37)
  );
}

function drawLandscape(canvas: HTMLCanvasElement) {
  const { width, height } = canvas.getBoundingClientRect();
  const context = canvas.getContext("2d");
  if (!context || !width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  context.scale(ratio, ratio);

  let seed = 1157;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let point = 0; point < width * height / 23; point++) {
    const x = random() * width;
    const y = random() * height;
    const edge = (Math.abs(x / width - 0.5) * 2) ** 2;
    const alpha = Math.min(0.45, Math.max(0, elevation(x / width, y / height)) * edge * random() * 0.5);
    context.fillStyle = `rgba(235, 223, 193, ${alpha})`;
    context.fillRect(Math.floor(x), Math.floor(y), 1, 1);
  }

  const columns = Math.ceil(width / 8);
  const rows = Math.ceil(height / 8);
  const stepX = width / columns;
  const stepY = height / rows;
  const grid = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, column) => elevation(column / columns, row / rows)),
  );
  context.lineWidth = 0.7;

  for (let band = 1; band <= 10; band++) {
    const level = 0.18 + band * 0.085;
    context.beginPath();
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const x = col * stepX;
        const y = row * stepY;
        const corners = [[x, y], [x + stepX, y], [x + stepX, y + stepY], [x, y + stepY]];
        const values = [grid[row][col], grid[row][col + 1], grid[row + 1][col + 1], grid[row + 1][col]];
        const intersections: number[][] = [];
        for (let edge = 0; edge < 4; edge++) {
          const next = (edge + 1) % 4;
          if ((values[edge] < level) === (values[next] < level)) continue;
          const weight = (level - values[edge]) / (values[next] - values[edge]);
          intersections.push(corners[edge].map((coordinate, dimension) =>
            coordinate + weight * (corners[next][dimension] - coordinate),
          ));
        }
        for (let index = 0; index + 1 < intersections.length; index += 2) {
          context.moveTo(intersections[index][0], intersections[index][1]);
          context.lineTo(intersections[index + 1][0], intersections[index + 1][1]);
        }
      }
    }
    context.strokeStyle = band % 3 === 0 ? "rgba(235, 223, 193, 0.43)" : "rgba(235, 223, 193, 0.25)";
    context.stroke();
  }
}

export function TopographyBackground({ viewport = false, className }: { viewport?: boolean; className?: string }) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const highlightRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = frameRef.current;
    const canvas = ref.current;
    const highlight = highlightRef.current;
    const host = backdropRef.current?.parentElement;
    if (!surface || !canvas || !highlight || !host) return;
    let paintFrame = 0;
    let pointerFrame = 0;
    let pointer: PointerEvent | undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scheduleDraw = () => {
      cancelAnimationFrame(paintFrame);
      paintFrame = requestAnimationFrame(() => {
        drawLandscape(canvas);
        highlight.width = canvas.width;
        highlight.height = canvas.height;
        highlight.getContext("2d")?.drawImage(canvas, 0, 0);
      });
    };
    const clearPointer = () => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      surface.removeAttribute("data-pointer-active");
    };
    const movePointer = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      pointer = event;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (!pointer) return;
        const bounds = surface.getBoundingClientRect();
        surface.style.setProperty("--terrain-x", `${pointer.clientX - bounds.left}px`);
        surface.style.setProperty("--terrain-y", `${pointer.clientY - bounds.top}px`);
        surface.setAttribute("data-pointer-active", "");
      });
    };
    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(canvas);
    host.addEventListener("pointermove", movePointer, { passive: true });
    host.addEventListener("pointerleave", clearPointer);
    reducedMotion.addEventListener("change", clearPointer);
    scheduleDraw();
    return () => {
      observer.disconnect();
      host.removeEventListener("pointermove", movePointer);
      host.removeEventListener("pointerleave", clearPointer);
      reducedMotion.removeEventListener("change", clearPointer);
      cancelAnimationFrame(paintFrame);
      clearPointer();
    };
  }, []);
  return <div ref={backdropRef} className={[styles.backdrop, className].filter(Boolean).join(" ")} aria-hidden="true" data-slot="topography-background">
    <div className={viewport ? styles.viewport : styles.surface} ref={frameRef}>
      <canvas className={styles.canvas} ref={ref} />
      <canvas className={styles.highlight} ref={highlightRef} />
    </div>
  </div>;
}
