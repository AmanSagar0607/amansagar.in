"use client";

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type AIOrbState = "idle" | "listening" | "speaking";

export const aiOrbPalettes = {
  graphite: { label: "Graphite", hue: 0, saturation: 0, brightness: -11 },
  silver: { label: "Silver", hue: 220, saturation: 5, brightness: 12 },
  amber: { label: "Amber", hue: 24, saturation: 92, brightness: 0 },
  glacier: { label: "Glacier", hue: 197, saturation: 78, brightness: 4 },
  jade: { label: "Jade", hue: 157, saturation: 67, brightness: 1 },
  violet: { label: "Violet", hue: 270, saturation: 77, brightness: 2 },
} as const;

export type AIOrbPalette = keyof typeof aiOrbPalettes;
export const defaultAIOrbPalette: AIOrbPalette = "graphite";

const tempo = { idle: 0.48, listening: 0.82, speaking: 1.24 };
const activityByState = { idle: 0, listening: 1, speaking: 2 };
const labels = { idle: "Idle", listening: "Listening", speaking: "Speaking" };
const steps = 144;
const center = 240;
const radius = 213;

type Point = { x: number; y: number; z: number };

function ribbonPoint(position: number, edge: number, phase: number, energy: number, activity: number): Point {
  const around = position * Math.PI * 2;
  const listen = Math.max(0, 1 - Math.abs(activity - 1));
  const speak = Math.max(0, activity - 1);
  const angle = around + phase * (0.08 + activity * 0.08) + 0.18 * listen * Math.sin(phase * 2 + around);
  const fold = 0.5 + 0.5 * Math.cos(around * 7 + (0.48 + activity * 0.24) * Math.sin(phase + around * 2));
  const breath = 0.64 + 0.065 * Math.sin(phase * 1.8) + listen * 0.12 * Math.sin(around * 3 - phase * 4) + speak * energy * (0.2 + 0.13 * Math.sin(around * 4 - phase * 7));
  const distance = 0.12 + breath * fold ** 1.65 * 0.76;
  const twist = around * 3 + phase + fold * 2;
  const width = edge * (0.1 + 0.075 * fold);
  const side = width * Math.cos(twist);
  const x = Math.cos(angle) * distance - Math.sin(angle) * side;
  const rise = Math.sin(angle) * distance + Math.cos(angle) * side;
  const depth = width * Math.sin(twist) + 0.25 * fold * Math.sin(around * 2 - phase);
  const tilt = 0.3 + (0.12 + listen * 0.16) * Math.sin(phase * 0.8);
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

function drawOrb(context: CanvasRenderingContext2D, phase: number, energy: number, activity: number, palette: AIOrbPalette) {
  const { hue, saturation, brightness } = aiOrbPalettes[palette];
  const color = (light: number, alpha = 1, shift = 0) =>
    `hsl(${hue + shift} ${saturation}% ${Math.max(3, Math.min(98, light + brightness))}% / ${alpha})`;
  context.clearRect(0, 0, center * 2, center * 2);
  traceShell(context, phase, 0.6 + activity * 0.25 + energy * 0.32);
  context.save();
  context.shadowColor = color(53, 0.36);
  context.shadowBlur = 20;
  context.fillStyle = color(16);
  context.fill();
  context.restore();
  context.save();
  context.clip();

  const glass = context.createRadialGradient(240, 220, 22, 240, 240, 224);
  glass.addColorStop(0, color(26));
  glass.addColorStop(0.49, color(12));
  glass.addColorStop(0.84, color(10));
  glass.addColorStop(1, color(44));
  context.fillStyle = glass;
  context.fillRect(0, 0, 480, 480);

  const sections = Array.from({ length: steps + 1 }, (_, index) => {
    const position = index / steps;
    return [ribbonPoint(position, -1, phase, energy, activity), ribbonPoint(position, 1, phase, energy, activity)] as const;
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
    const reflection = depth * 24;
    const shade = context.createLinearGradient(edgeA.x, edgeA.y, edgeB.x, edgeB.y);
    shade.addColorStop(0, color(light + 12, 0.88, reflection));
    shade.addColorStop(0.43, color(light + 27, 0.96, reflection + 9));
    shade.addColorStop(1, color(light - 14, 0.66, reflection - 5));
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
  core.addColorStop(0, color(83, 0.45 + energy * 0.2, 12));
  core.addColorStop(0.38, color(55, 0.18));
  core.addColorStop(1, color(55, 0));
  context.fillStyle = core;
  context.fillRect(0, 0, 480, 480);

  const glare = context.createRadialGradient(127, 103, 4, 158, 128, 138);
  glare.addColorStop(0, color(95, 0.52));
  glare.addColorStop(0.34, color(75, 0.13));
  glare.addColorStop(1, color(75, 0));
  context.fillStyle = glare;
  context.fillRect(0, 0, 480, 480);
  context.restore();

  const rim = context.createLinearGradient(80, 74, 375, 405);
  rim.addColorStop(0, color(90, 0.9));
  rim.addColorStop(0.37, color(67, 0.32));
  rim.addColorStop(0.74, color(55, 0.22));
  rim.addColorStop(1, color(69, 0.84));
  context.lineWidth = 1.7;
  context.strokeStyle = rim;
  context.stroke();

  const speaking = Math.max(0, activity - 1);
  if (speaking > 0.01) {
    context.beginPath();
    for (let index = 0; index <= 80; index++) {
      const t = index / 80;
      const amplitude = Math.sin(Math.PI * t) ** 2 * energy * 24;
      const y = 383 + amplitude * (Math.sin(t * 28 - phase * 11) + 0.35 * Math.sin(t * 51 - phase * 15));
      if (index === 0) context.moveTo(124, y);
      else context.lineTo(124 + t * 232, y);
    }
    context.save();
    context.lineWidth = 2.4;
    context.shadowColor = color(72, 0.8);
    context.shadowBlur = 12;
    context.strokeStyle = color(93, speaking * 0.9);
    context.stroke();
    context.restore();
  }
}

export function AIOrb({ state = "idle", palette = defaultAIOrbPalette, paused = false, audioLevel, className }: {
  state?: AIOrbState;
  palette?: AIOrbPalette;
  paused?: boolean;
  /** Optional normalized speaking level from an audio source, in the range 0 to 1. */
  audioLevel?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0.7);
  const energy = useRef(0.4);
  const activity = useRef(activityByState[state]);
  const speed = useRef(tempo[state]);
  const level = useRef(audioLevel);
  const visible = useInView(canvas, { amount: 0.15 });
  const reducedMotion = useReducedMotion();

  useEffect(() => { level.current = audioLevel; }, [audioLevel]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;

    const draw = () => {
      const { clientWidth, clientHeight } = element;
      if (!clientWidth || !clientHeight) return;
      const density = Math.min(window.devicePixelRatio || 1, 3);
      const width = Math.max(1, Math.round(clientWidth * density));
      const height = Math.max(1, Math.round(clientHeight * density));
      if (element.width !== width) element.width = width;
      if (element.height !== height) element.height = height;
      context.setTransform(width / (center * 2), 0, 0, height / (center * 2), 0, 0);
      drawOrb(context, phase.current, energy.current, activity.current, palette);
    };

    const target = activityByState[state];
    if (reducedMotion || paused) {
      activity.current = target;
      energy.current = state === "speaking" ? 0.68 : 0.4;
    }
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    if (reducedMotion || paused || !visible) return () => resize.disconnect();

    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const elapsed = now - previous;
      if (elapsed >= 1000 / 32) {
        const seconds = Math.min(elapsed / 1000, 0.08);
        const blend = 1 - Math.exp(-seconds * 6);
        activity.current += (target - activity.current) * blend;
        speed.current += (tempo[state] - speed.current) * blend;
        phase.current += seconds * speed.current;
        const sample = level.current;
        const speech = typeof sample === "number" && Number.isFinite(sample)
          ? Math.min(1, Math.max(0, sample))
          : 0.24 + 0.65 * (0.5 + 0.5 * Math.sin(phase.current * 8)) ** 2 * (0.6 + 0.4 * Math.cos(phase.current * 3));
        const desiredEnergy = state === "speaking" ? speech : 0.35;
        energy.current += (desiredEnergy - energy.current) * (1 - Math.exp(-seconds * 11));
        draw();
        previous = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { resize.disconnect(); cancelAnimationFrame(frame); };
  }, [palette, paused, reducedMotion, state, visible]);

  return (
    <div role="img" aria-label={`AI orb: ${labels[state]}`} className={cn("relative aspect-square w-full max-w-56", className)}>
      <canvas ref={canvas} aria-hidden="true" width={480} height={480} className="relative block size-full" />
    </div>
  );
}
