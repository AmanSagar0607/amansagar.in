"use client";

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type AIOrbState = "idle" | "listening" | "speaking";

const tempo = { idle: 0.48, listening: 0.82, speaking: 1.24 };
const labels = { idle: "Idle", listening: "Listening", speaking: "Speaking" };
const steps = 144;
const center = 240;
const radius = 213;

type Point = { x: number; y: number; z: number };

function ribbonPoint(position: number, edge: number, phase: number, energy: number): Point {
  const around = position * Math.PI * 2;
  const angle = around + 0.48 * Math.sin(phase * 0.7) + phase * 0.23;
  const fold = 0.5 + 0.5 * Math.cos(around * 7 + 0.88 * Math.sin(phase + around * 2));
  const breath = 0.72 + 0.12 * energy * Math.sin(phase * 2.8 + around * 2);
  const distance = 0.12 + breath * fold ** 1.65 * 0.76;
  const twist = around * 3 + phase + fold * 2;
  const width = edge * (0.1 + 0.075 * fold);
  const side = width * Math.cos(twist);
  const x = Math.cos(angle) * distance - Math.sin(angle) * side;
  const rise = Math.sin(angle) * distance + Math.cos(angle) * side;
  const depth = width * Math.sin(twist) + 0.25 * fold * Math.sin(around * 2 - phase);
  const tilt = 0.3 + 0.19 * Math.sin(phase * 0.8);
  const y = rise * Math.cos(tilt) - depth * Math.sin(tilt);
  const z = rise * Math.sin(tilt) + depth * Math.cos(tilt);
  const perspective = radius / (1 - z * 0.28);
  return { x: center + x * perspective, y: center + y * perspective, z };
}

function traceShell(context: CanvasRenderingContext2D, phase: number, energy: number) {
  context.beginPath();
  for (let index = 0; index <= 96; index++) {
    const angle = index / 96 * Math.PI * 2;
    const edge = radius * (0.96 + 0.018 * energy * Math.sin(angle * 3 + phase) + 0.012 * Math.cos(angle * 5 - phase * 1.4));
    const x = center + Math.cos(angle) * edge;
    const y = center + Math.sin(angle) * edge;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
}

function drawOrb(context: CanvasRenderingContext2D, phase: number, energy: number) {
  context.clearRect(0, 0, center * 2, center * 2);
  traceShell(context, phase, energy);
  context.save();
  context.shadowColor = "rgba(255,123,43,.46)";
  context.shadowBlur = 20;
  context.fillStyle = "#392018";
  context.fill();
  context.restore();
  context.save();
  context.clip();

  const glass = context.createRadialGradient(240, 220, 22, 240, 240, 224);
  glass.addColorStop(0, "#5c2910");
  glass.addColorStop(0.49, "#291510");
  glass.addColorStop(0.84, "#26120b");
  glass.addColorStop(1, "#a84516");
  context.fillStyle = glass;
  context.fillRect(0, 0, 480, 480);

  const sections = Array.from({ length: steps + 1 }, (_, index) => {
    const position = index / steps;
    return [ribbonPoint(position, -1, phase, energy), ribbonPoint(position, 1, phase, energy)] as const;
  });
  const strips = sections.slice(1).map(([rightA, rightB], index) => {
    const [leftA, leftB] = sections[index];
    const depth = (leftA.z + leftB.z + rightA.z + rightB.z) / 4;
    const facing = (rightA.x - leftA.x) * (leftB.y - leftA.y) - (rightA.y - leftA.y) * (leftB.x - leftA.x);
    return { points: [leftA, rightA, rightB, leftB], depth, facing };
  }).sort((a, b) => a.depth - b.depth);

  for (const { points, depth, facing } of strips) {
    const [edgeA, , , edgeB] = points;
    const light = 44 + depth * 45 + Math.min(16, Math.abs(facing) / 10);
    const hue = 19 + depth * 34;
    const shade = context.createLinearGradient(edgeA.x, edgeA.y, edgeB.x, edgeB.y);
    shade.addColorStop(0, `hsla(${hue} 90% ${light + 12}% / .88)`);
    shade.addColorStop(0.43, `hsla(${hue + 9} 98% ${Math.min(light + 27, 94)}% / .96)`);
    shade.addColorStop(1, `hsla(${hue - 5} 88% ${Math.max(light - 14, 16)}% / .66)`);
    context.beginPath();
    context.moveTo(edgeA.x, edgeA.y);
    for (const point of points.slice(1)) context.lineTo(point.x, point.y);
    context.closePath();
    context.fillStyle = shade;
    context.fill();
    context.strokeStyle = shade;
    context.lineWidth = 0.5;
    context.stroke();
  }

  const core = context.createRadialGradient(235, 236, 4, 240, 240, 92 + 18 * Math.sin(phase * 2.8));
  core.addColorStop(0, "rgba(255,218,161,.64)");
  core.addColorStop(0.38, "rgba(255,121,27,.18)");
  core.addColorStop(1, "rgba(255,121,27,0)");
  context.fillStyle = core;
  context.fillRect(0, 0, 480, 480);

  const glare = context.createRadialGradient(127, 103, 4, 158, 128, 138);
  glare.addColorStop(0, "rgba(255,237,213,.52)");
  glare.addColorStop(0.34, "rgba(255,185,108,.13)");
  glare.addColorStop(1, "rgba(255,185,108,0)");
  context.fillStyle = glare;
  context.fillRect(0, 0, 480, 480);
  context.restore();

  const rim = context.createLinearGradient(80, 74, 375, 405);
  rim.addColorStop(0, "rgba(255,223,183,.9)");
  rim.addColorStop(0.37, "rgba(255,151,67,.32)");
  rim.addColorStop(0.74, "rgba(255,124,44,.22)");
  rim.addColorStop(1, "rgba(255,158,75,.84)");
  context.lineWidth = 1.7;
  context.strokeStyle = rim;
  context.stroke();
}

export function AIOrb({ state = "idle", paused = false, className }: {
  state?: AIOrbState;
  paused?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0.7);
  const energy = useRef(1);
  const visible = useInView(canvas, { amount: 0.15 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;

    const target = state === "speaking" ? 1.85 : state === "listening" ? 1.3 : 1;
    if (reducedMotion || paused) energy.current = target;
    drawOrb(context, phase.current, energy.current);
    if (reducedMotion || paused || !visible) return;

    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const elapsed = now - previous;
      if (elapsed >= 1000 / 32) {
        const seconds = Math.min(elapsed / 1000, 0.08);
        phase.current += seconds * tempo[state];
        energy.current += (target - energy.current) * Math.min(seconds * 6, 1);
        drawOrb(context, phase.current, energy.current);
        previous = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, reducedMotion, state, visible]);

  return (
    <div role="img" aria-label={`AI orb: ${labels[state]}`} className={cn("relative aspect-square w-full max-w-56", className)}>
      <canvas ref={canvas} aria-hidden="true" width={480} height={480} className="relative block size-full" />
    </div>
  );
}
