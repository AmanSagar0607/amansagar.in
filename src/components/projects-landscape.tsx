"use client";

import { useEffect, useRef } from "react";
import styles from "./projects-landscape.module.css";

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

export function ProjectsLandscape() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    const scheduleDraw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => drawLandscape(canvas));
    };
    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(canvas);
    scheduleDraw();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <div className={styles.backdrop} aria-hidden="true">
    <canvas className={styles.canvas} ref={ref} />
  </div>;
}
