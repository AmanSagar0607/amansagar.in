/**
 * Original sunflower arrangements on both edges.
 * Vines keep still at the root, sway at the tip, lean away from the pointer and draw up as the footer rises.
 */
import { drawSunflower } from './sunflower';

type Draw = (context: CanvasRenderingContext2D) => void;
type Bloom = { at: number; sprite: number; scale: number; turn: number; offset: number };
type Vine = { x: number; arch: number; length: number; sway: number; phase: number; rate: number; blooms: Bloom[]; lag: number; shown: number };
type Side = "left" | "right";

export const GARDEN_WIDTH = 190;
const DESIGN_HEIGHT = 760;
const FRAME_MS = 27;
const SPRITE_SCALE = 3;

const random = (seed: number) => () => {
  seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9) | 0;
  return (seed >>> 0) / 4294967296;
};

function sprite(size: number, dim: boolean, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * SPRITE_SCALE;
  const context = canvas.getContext("2d")!;
  context.scale(SPRITE_SCALE, SPRITE_SCALE);
  context.translate(size / 2, size / 2);
  // Dimming is baked in, so night costs nothing per frame.
  if (dim) context.filter = "brightness(.78)";
  draw(context);
  return canvas;
}

function petal(context: CanvasRenderingContext2D, length: number, width: number, base: string, tip: string) {
  const fill = context.createLinearGradient(0, 0, 0, -length);
  fill.addColorStop(0, base);
  fill.addColorStop(1, tip);
  context.fillStyle = fill;
  context.beginPath();
  context.moveTo(0, 0);
  context.bezierCurveTo(-width, -length * 0.35, -width * 0.9, -length, 0, -length);
  context.bezierCurveTo(width * 0.9, -length, width, -length * 0.35, 0, 0);
  context.fill();
  context.strokeStyle = "rgb(60 10 10 / 13%)";
  context.lineWidth = 0.35;
  context.beginPath();
  context.moveTo(0, -1);
  context.lineTo(0, -length * 0.85);
  context.stroke();
}

const shade = (context: CanvasRenderingContext2D, color: string) => {
  context.shadowColor = color;
  context.shadowBlur = 3;
  context.shadowOffsetY = 2;
};

const leaf = (base: string, tip: string): Draw => (context) => {
  shade(context, "rgb(0 20 0 / 25%)");
  petal(context, 18, 8, base, tip);
};
function drawSprites(dim: boolean) {
  const leaves = [["#1d4a23", "#3f7d38"], ["#28592a", "#5c9a47"], ["#163c1d", "#2f6a30"]]
    .map(([base, tip]) => sprite(40, dim, leaf(base, tip)));
  return [...leaves, ...[12, 14, 16].map((radius) => sprite(36, dim, (context) => drawSunflower(context, radius)))];
}

function grow(seed: number, shapes: [x: number, length: number, sway: number][]): Vine[] {
  return shapes.map(([x, length, sway], index) => {
    const next = random(seed + index * 97);
    const leaves: Bloom[] = [];
    const flowers: Bloom[] = [];
    const side = () => (next() < 0.5 ? -1 : 1);
    for (let at = 4; at < length; at += 7) {
      const t = at / length;
      leaves.push({ at, sprite: (next() * 3) | 0, scale: (1.15 - 0.45 * t) * (0.8 + next() * 0.4), turn: side() * (1.5 + next() * 1.2), offset: (next() * 2 - 1) * 13 * (1 - t * 0.6) });
      if (at > 12 && next() < 0.16) {
        flowers.push({ at, sprite: 3 + Math.floor(next() * 3), scale: (1.25 - t * 0.65) * (0.8 + next() * 0.4), turn: next() * 6.3, offset: side() * (7 + next() * 12) });
      }
    }
    return { x, arch: 26 + next() * 40, length, sway, phase: next() * 6, rate: 0.55 + next() * 0.3, blooms: [...leaves, ...flowers], lag: ((index * 0.618) % 1) * 90, shown: 0 };
  });
}

export function growGarden(leftCanvas: HTMLCanvasElement, rightCanvas: HTMLCanvasElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const isDark = () => root.classList.contains("dark");
  const sides = [
    { canvas: leftCanvas, side: "left" as Side, vines: grow(11, [[14, 300, 7], [46, 560, 10], [78, 230, 7], [4, 430, 8]]) },
    { canvas: rightCanvas, side: "right" as Side, vines: grow(29, [[176, 330, 8], [142, 520, 11], [108, 250, 8], [184, 610, 9]]) },
  ];
  const art = new Map<boolean, HTMLCanvasElement[]>();
  const spritesFor = () => {
    const dark = isDark();
    if (!art.has(dark)) art.set(dark, drawSprites(dark));
    return art.get(dark)!;
  };

  let frame = 0;
  let last = 0;
  let time = 0;
  let pointer = { x: -999, y: -999 };
  let height = window.innerHeight;
  let width = root.clientWidth;
  let density = 1;
  let margin = GARDEN_WIDTH;
  let zoom = 1;

  function measure() {
    height = window.innerHeight;
    width = root.clientWidth;
    density = Math.min(window.devicePixelRatio || 1, 2);
    // The narrower of the page's own margin and the header's, so vines stay off both.
    const edges = ["main", ".studio-bar-inner"].flatMap((name) => document.querySelector(name)?.getBoundingClientRect() ?? [])
      .filter((box) => box.width < width).map((box) => Math.min(box.left, width - box.right));
    margin = edges.length ? Math.min(...edges) : GARDEN_WIDTH;
    zoom = Math.min(1.45, Math.max(1, margin / 180));
    for (const { canvas } of sides) {
      canvas.style.width = `${GARDEN_WIDTH * zoom}px`;
      canvas.width = Math.round(GARDEN_WIDTH * zoom * density);
      canvas.height = Math.round(height * density);
    }
  }

  /** The vines stop above the sunflower field that closes the page. */
  const floorTop = () => (document.querySelector("[data-sunflower-field]")?.getBoundingClientRect().top ?? Infinity) - 24;

  function draw(elapsed: number) {
    const limit = floorTop() / zoom;
    const px = pointer.x / zoom;
    const py = pointer.y / zoom;
    const pixel = density * zoom;
    const stretch = Math.min(1.2, height / zoom / DESIGN_HEIGHT);
    for (const { canvas, side, vines } of sides) {
      const context = canvas.getContext("2d")!;
      const sprites = spritesFor();
      const originX = side === "right" ? width / zoom - GARDEN_WIDTH : 0;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const vine of vines) {
        // Drop a vine that would reach the text on narrower windows.
        const reach = (side === "right" ? GARDEN_WIDTH - vine.x : vine.x) + 26;
        if (reach * zoom > margin) continue;
        const length = vine.length * stretch;
        const target = Math.max(0, Math.min(length, limit - vine.lag));
        const speed = target < vine.shown ? 10 : 3;
        vine.shown = elapsed ? vine.shown + (target - vine.shown) * (1 - Math.exp(-elapsed * speed)) : target;
        const place = (distance: number): [number, number] => {
          const u = distance / length;
          const loose = u * u;
          const sway = vine.sway * loose * (Math.sin(vine.rate * time + vine.phase + u) * 0.75 + Math.sin(vine.rate * 0.57 * time + vine.phase * 2 - u) * 0.25);
          const root = Math.max(0, 1 - u / 0.3);
          const x = vine.x + sway + (side === "right" ? 1 : -1) * vine.arch * root * root;
          const y = distance - 6;
          const dx = x + originX - px;
          const away = Math.hypot(dx, y - py) || 1;
          const push = Math.max(0, 1 - away / 200);
          return [x + (dx / away) * push * push * 14 * loose, y];
        };
        context.setTransform(pixel, 0, 0, pixel, 0, 0);
        context.strokeStyle = "#4c5a2a";
        context.lineWidth = 1.6;
        context.beginPath();
        for (let distance = 0; distance <= vine.shown; distance += 12) {
          const [x, y] = place(distance);
          if (distance) context.lineTo(x, y); else context.moveTo(x, y);
        }
        context.stroke();
        for (const bloom of vine.blooms) {
          const distance = bloom.at * stretch;
          const open = Math.min(1, (vine.shown - distance) / 46);
          if (open <= 0) continue;
          const [x, y] = place(distance);
          const cos = Math.cos(bloom.turn) * bloom.scale * open * pixel;
          const sin = Math.sin(bloom.turn) * bloom.scale * open * pixel;
          const image = sprites[bloom.sprite];
          const size = image.width / SPRITE_SCALE;
          context.setTransform(cos, sin, -sin, cos, (x + bloom.offset * open) * pixel, y * pixel);
          context.drawImage(image, -size / 2, -size / 2, size, size);
        }
      }
    }
  }

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    if (now - last < FRAME_MS) return;
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    time += elapsed;
    // The pointer eases, so vines give way gradually.
    lean.x += (pointerTarget.x - lean.x) * 0.18;
    lean.y += (pointerTarget.y - lean.y) * 0.18;
    pointer = lean;
    draw(elapsed);
  };
  const lean = { x: -999, y: -999 };
  let pointerTarget = { x: -999, y: -999 };

  function run() {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    if (reduced.matches) draw(0);
    else frame = requestAnimationFrame(loop);
  }
  const still = () => { if (reduced.matches) draw(0); };
  const resize = () => { measure(); draw(0); };
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    if (pointerTarget.x < 0) { lean.x = event.clientX; lean.y = event.clientY; }
    pointerTarget = { x: event.clientX, y: event.clientY };
  };
  const leave = () => { pointerTarget = { x: -999, y: -999 }; };

  const theme = new MutationObserver(() => draw(0.001));
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  const size = new ResizeObserver(resize);
  size.observe(document.body);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", still, { passive: true });
  window.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", run);
  reduced.addEventListener("change", run);
  measure();
  draw(0);
  run();
  leftCanvas.dataset.ready = rightCanvas.dataset.ready = "";

  return () => {
    cancelAnimationFrame(frame);
    theme.disconnect();
    size.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", still);
    window.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", run);
    reduced.removeEventListener("change", run);
  };
}
