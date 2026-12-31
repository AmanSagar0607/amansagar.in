/**
 * Original hanging plants: bougainvillea on the left, amaltas (golden shower) on the right.
 * Vines keep still at the root, sway at the tip, lean away from the pointer and draw up as the footer rises.
 */
type Draw = (context: CanvasRenderingContext2D) => void;
type Bloom = { at: number; sprite: number; scale: number; turn: number; offset: number };
type Vine = { x: number; arch: number; length: number; sway: number; phase: number; rate: number; blooms: Bloom[]; lag: number; shown: number };
type Plant = "bougainvillea" | "amaltas";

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

const flower = (length: number, width: number, base: string, tip: string, squash: number, heart: Draw): Draw => (context) => {
  shade(context, "rgb(40 20 0 / 28%)");
  context.scale(1, squash);
  for (let i = 0; i < 5; i++) {
    context.save();
    context.rotate(i * 1.2566 + 0.2);
    petal(context, length, width, base, tip);
    context.restore();
  }
  context.shadowColor = "transparent";
  heart(context);
};

const stamens: Draw = (context) => {
  context.strokeStyle = "#8a6a08";
  context.lineWidth = 0.7;
  for (let i = 0; i < 6; i++) {
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(i - 2.5, 4, (i - 2.5) * 1.8, 7);
    context.stroke();
  }
};
/** Three papery bracts around a small cream flower. */
const bracts = (base: string, tip: string, squash: number): Draw => (context) => {
  shade(context, "rgb(40 0 25 / 28%)");
  context.scale(1, squash);
  for (let i = 0; i < 3; i++) {
    context.save();
    context.rotate(i * 2.094 + 0.3);
    petal(context, 13, 8.5, base, tip);
    context.restore();
  }
  context.shadowColor = "transparent";
  context.fillStyle = "#fff3d6";
  for (let i = 0; i < 3; i++) {
    context.beginPath();
    context.arc(Math.cos(i * 2.094) * 2, Math.sin(i * 2.094) * 2, 1.2, 0, 7);
    context.fill();
  }
};
const leaf = (base: string, tip: string): Draw => (context) => {
  shade(context, "rgb(0 20 0 / 25%)");
  petal(context, 18, 8, base, tip);
};
const bud: Draw = (context) => {
  context.fillStyle = "#d9b81f";
  context.beginPath();
  context.ellipse(0, 0, 3, 4, 0, 0, 7);
  context.fill();
  context.fillStyle = "#f6dd58";
  context.beginPath();
  context.ellipse(-0.8, -1, 1.4, 2, 0, 0, 7);
  context.fill();
};

/** Indexes 0-2 are leaves, 3 onward are the plant's flowers; amaltas ends with a bud. */
function drawSprites(plant: Plant, dim: boolean) {
  const leaves = [["#1d4a23", "#3f7d38"], ["#28592a", "#5c9a47"], ["#163c1d", "#2f6a30"]].map(([a, b]) => sprite(40, dim, leaf(a, b)));
  if (plant === "amaltas") return [...leaves,
    sprite(34, dim, flower(12, 6.5, "#e2a406", "#ffe04a", 1, stamens)),
    sprite(34, dim, flower(12, 6.5, "#f0b90d", "#ffe968", 0.72, stamens)),
    sprite(34, dim, flower(12, 6.5, "#d99a04", "#fbd432", 0.9, stamens)),
    sprite(16, dim, bud)];
  return [...leaves,
    sprite(34, dim, bracts("#8f0d5c", "#d9258f", 1)),
    sprite(34, dim, bracts("#a5126b", "#ec4fa6", 0.8)),
    sprite(34, dim, bracts("#7a0a4e", "#c21c7e", 0.92)),
    sprite(34, dim, bracts("#b21a74", "#f47fc0", 0.74))];
}

function grow(plant: Plant, seed: number, shapes: [x: number, length: number, sway: number][]): Vine[] {
  return shapes.map(([x, length, sway], index) => {
    const next = random(seed + index * 97);
    const leaves: Bloom[] = [];
    const flowers: Bloom[] = [];
    const side = () => (next() < 0.5 ? -1 : 1);
    if (plant === "amaltas") {
      for (let at = 6; at < length * 0.32; at += 9) leaves.push({ at, sprite: (next() * 3) | 0, scale: 0.95 + next() * 0.35, turn: side() * (1.7 + next() * 0.7), offset: 0 });
      for (let at = length * 0.2; at < length; at += 4.6) {
        const t = (at - length * 0.2) / (length * 0.8);
        const young = t > 0.84;
        flowers.push({ at, sprite: young ? 6 : 3 + ((next() * 3) | 0), scale: (young ? 0.95 : 0.95 - 0.35 * t) * (0.85 + next() * 0.3), turn: next() * 6.3, offset: (next() * 2 - 1) * ((1 - t) * 24 + 3) });
      }
    } else {
      for (let at = 4; at < length; at += 7) {
        const t = at / length;
        leaves.push({ at, sprite: (next() * 3) | 0, scale: (1.15 - 0.45 * t) * (0.8 + next() * 0.4), turn: side() * (1.5 + next() * 1.2), offset: (next() * 2 - 1) * 13 * (1 - t * 0.6) });
        if (next() < 0.17) for (let i = 0; i < 5; i++) flowers.push({ at: at + next() * 16, sprite: 3 + ((next() * 4) | 0), scale: 0.7 + next() * 0.35, turn: next() * 6.3, offset: (next() * 2 - 1) * 17 });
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
    { canvas: leftCanvas, plant: "bougainvillea" as const, vines: grow("bougainvillea", 11, [[14, 300, 7], [46, 560, 10], [78, 230, 7], [4, 430, 8]]) },
    { canvas: rightCanvas, plant: "amaltas" as const, vines: grow("amaltas", 29, [[176, 330, 8], [142, 520, 11], [108, 250, 8], [184, 610, 9]]) },
  ];
  const art = new Map<string, HTMLCanvasElement[]>();
  const spritesFor = (plant: Plant) => {
    const key = plant + isDark();
    if (!art.has(key)) art.set(key, drawSprites(plant, isDark()));
    return art.get(key)!;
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

  /** The vines stop above the ridgeline that closes the page. */
  const floorTop = () => (document.querySelector(".site-ridgeline-section")?.getBoundingClientRect().top ?? Infinity) - 24;

  function draw(elapsed: number) {
    const limit = floorTop() / zoom;
    const px = pointer.x / zoom;
    const py = pointer.y / zoom;
    const pixel = density * zoom;
    const stretch = Math.min(1.2, height / zoom / DESIGN_HEIGHT);
    for (const { canvas, plant, vines } of sides) {
      const context = canvas.getContext("2d")!;
      const sprites = spritesFor(plant);
      const originX = plant === "amaltas" ? width / zoom - GARDEN_WIDTH : 0;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const vine of vines) {
        // Drop a vine that would reach the text on narrower windows.
        const reach = (plant === "amaltas" ? GARDEN_WIDTH - vine.x : vine.x) + 26;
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
          const x = vine.x + sway + (plant === "amaltas" ? 1 : -1) * vine.arch * root * root;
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
