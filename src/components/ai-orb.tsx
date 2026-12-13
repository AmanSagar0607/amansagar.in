"use client";

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type AIOrbState = "idle" | "listening" | "speaking";

const tempo = { idle: 0.34, listening: 0.68, speaking: 1.15 };
const labels = { idle: "Idle", listening: "Listening", speaking: "Speaking" };
const steps = 144;
const center = 240;
const radius = 213;

type Point = { x: number; y: number; z: number };

function ribbonPoint(position: number, edge: number, phase: number, energy: number): Point {
  const angle = position * Math.PI * 4.3 + phase;
  const height = (position - 0.5) * 1.16;
  const curl = 0.57 + Math.sin(position * 12 - phase * 1.6) * 0.09 * energy;
  const twist = angle * 0.78 + phase * 0.6;
  const width = edge * 0.17 * Math.sin(Math.PI * position) ** 0.45;
  const distance = curl + width * Math.sin(twist);
  const rise = height + width * Math.cos(twist) + Math.sin(angle + phase) * 0.09 * energy;
  const x = Math.cos(angle) * distance;
  const depth = Math.sin(angle) * distance;
  const y = rise * 0.9 - depth * 0.43;
  const z = rise * 0.43 + depth * 0.9;
  const perspective = radius / (1 - z * 0.23);
  return { x: center + x * perspective, y: center + y * perspective, z };
}

function drawOrb(context: CanvasRenderingContext2D, phase: number, energy: number) {
  context.clearRect(0, 0, center * 2, center * 2);
  context.save();
  context.beginPath();
  context.arc(center, center, radius, 0, Math.PI * 2);
  context.clip();

  const glass = context.createRadialGradient(155, 112, 12, 258, 263, 240);
  glass.addColorStop(0, "#eeeeee");
  glass.addColorStop(0.45, "#a9aaaf");
  glass.addColorStop(0.82, "#34353b");
  glass.addColorStop(1, "#16171c");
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
    const light = 48 + (depth + 0.65) * 37 + Math.min(15, Math.abs(facing) / 9);
    const shade = context.createLinearGradient(edgeA.x, edgeA.y, edgeB.x, edgeB.y);
    shade.addColorStop(0, `hsl(225 8% ${light + 10}%)`);
    shade.addColorStop(0.34, `hsl(225 9% ${Math.min(light + 26, 100)}%)`);
    shade.addColorStop(1, `hsl(230 10% ${Math.max(light - 29, 10)}%)`);
    context.beginPath();
    context.moveTo(edgeA.x, edgeA.y);
    for (const point of points.slice(1)) context.lineTo(point.x, point.y);
    context.closePath();
    context.fillStyle = shade;
    context.fill();
    context.strokeStyle = shade;
    context.lineWidth = 0.8;
    context.stroke();
  }

  const glare = context.createRadialGradient(152, 104, 6, 197, 161, 216);
  glare.addColorStop(0, "rgba(255,255,255,.52)");
  glare.addColorStop(0.42, "rgba(255,255,255,.12)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(0, 0, 480, 480);
  context.restore();

  context.beginPath();
  context.arc(center, center, radius - 1, 0, Math.PI * 2);
  context.lineWidth = 2;
  context.strokeStyle = "rgba(245,245,255,.48)";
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
      <div aria-hidden="true" className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_32%_24%,#eaeaea,#85858a_46%,#232428_85%)] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.55)]" />
      <canvas ref={canvas} aria-hidden="true" width={480} height={480} className="relative block size-full" />
    </div>
  );
}
