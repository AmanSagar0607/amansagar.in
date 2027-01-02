export type Palette = typeof day;
type Paint = (ctx: CanvasRenderingContext2D) => void;
type Box = { x: number; y: number; width: number; height: number };

const day = {
  gold: "#f0a818", deep: "#cf7410", seed: "#5a3216", leaf: "#7d9a45", leafDeep: "#47642f", soil: "#c79a4c",
  stone: "#cf8a62", stoneDeep: "#8f4d3c", marble: "#cdbba8", marbleDeep: "#84716b", city: "#b79f96",
  tree: "#8fa365", treeDeep: "#55703f", water: "#9db4b4", light: "#f3b04a", steel: "#a9b2b6", steelDeep: "#5d6a72",
  glass: "#3c4f5b", red: "#b0174b", bird: "#8a7f7a", cloud: "#a9c0cf",
};
const night: Palette = {
  gold: "#dca63a", deep: "#a4681d", seed: "#6b4322", leaf: "#4f7350", leafDeep: "#2f4d3b", soil: "#4a5a4e",
  stone: "#b98563", stoneDeep: "#6d4a42", marble: "#b4b8c6", marbleDeep: "#62677a", city: "#5b6580",
  tree: "#3f5f52", treeDeep: "#27413a", water: "#5d7597", light: "#efe6c4", steel: "#8f9db0", steelDeep: "#56637a",
  glass: "#ffd27a", red: "#c8405a", bird: "#66708a", cloud: "#4a566e",
};
export const palette = (dark: boolean) => (dark ? night : day);

/** Each layer owns a seed, so its dots keep their places when the theme repaints it. */
export function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Kept in main memory, so an idle tab cannot lose the artwork with its GPU context. */
export function layer(width: number, height: number, density: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width * density));
  canvas.height = Math.max(1, Math.ceil(height * density));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(density, density);
  return { canvas, ctx };
}

const SAMPLE = 2;

/** Paint smooth shapes out of sight, then redraw them as dots. `clear` removes whatever stands behind the shape. */
export function stipple(out: CanvasRenderingContext2D, box: Box, seed: number, paint: Paint, style: {
  cell: number; dot?: number; jitter?: number; fill?: number; alpha?: number; clear?: number;
}) {
  const { cell, dot = 0.42, jitter = 0.6, fill = 1, alpha = 1, clear = 1 } = style;
  const random = randomFrom(seed);
  const source = layer(box.width, box.height, SAMPLE);
  source.ctx.translate(-box.x, -box.y);
  paint(source.ctx);
  const { width } = source.canvas;
  const { data } = source.ctx.getImageData(0, 0, width, source.canvas.height);
  out.save();
  out.translate(box.x, box.y);
  if (clear) {
    out.globalCompositeOperation = "destination-out";
    out.globalAlpha = clear;
    out.drawImage(source.canvas, 0, 0, width / SAMPLE, source.canvas.height / SAMPLE);
    out.globalCompositeOperation = "source-over";
  }
  for (let row = 0; row * cell < box.height; row++) {
    for (let gx = (row % 2) * cell / 2; gx < box.width; gx += cell) {
      const x = Math.max(0, gx + (random() - 0.5) * cell * jitter);
      const y = Math.max(0, row * cell + (random() - 0.5) * cell * jitter);
      const chance = random();
      const tone = random();
      const at = (Math.floor(y * SAMPLE) * width + Math.floor(x * SAMPLE)) * 4;
      const cover = (data[at + 3] ?? 0) / 255;
      if (cover < 0.08 || chance > cover * fill) continue;
      out.globalAlpha = alpha * (0.72 + tone * 0.28);
      out.fillStyle = `rgb(${data[at]},${data[at + 1]},${data[at + 2]})`;
      out.beginPath();
      out.arc(x, y, cell * dot * (0.8 + tone * 0.4), 0, 7);
      out.fill();
    }
  }
  out.restore();
}

export function across(ctx: CanvasRenderingContext2D, left: number, right: number, from: string, to: string) {
  const gradient = ctx.createLinearGradient(left, 0, right, 0);
  gradient.addColorStop(0, from);
  gradient.addColorStop(1, to);
  return gradient;
}

// The monuments stand on y = 0, centred on x = 0.

/** Five tapering storeys, each closed by a balcony. The upper two are faced in marble. */
export function qutubMinar(ctx: CanvasRenderingContext2D, p: Palette) {
  const storeys = [[0, 52, 11.5, 8.6], [52, 82, 8, 6.3], [82, 106, 5.8, 4.7], [106, 122, 4.2, 3.6], [122, 136, 3.2, 2.3]];
  storeys.forEach(([bottom, top, wide, narrow], i) => {
    ctx.fillStyle = across(ctx, -wide, wide, i > 2 ? p.marble : p.stone, p.stoneDeep);
    ctx.beginPath();
    ctx.moveTo(-wide, -bottom);
    ctx.lineTo(-narrow, -top);
    ctx.lineTo(narrow, -top);
    ctx.lineTo(wide, -bottom);
    ctx.fill();
    ctx.fillStyle = p.stoneDeep;
    ctx.fillRect(-narrow - 2.2, -top - 1, narrow * 2 + 4.4, 2.6);
    ctx.globalAlpha = 0.55;
    for (let flute = -2; flute <= 2; flute++) ctx.fillRect(flute * wide * 0.36 - 0.4, -top + 2, 0.9, top - bottom - 3);
    ctx.globalAlpha = 1;
  });
  ctx.beginPath();
  ctx.arc(0, -137, 2.2, Math.PI, 0);
  ctx.fill();
}

export function indiaGate(ctx: CanvasRenderingContext2D, p: Palette) {
  ctx.fillStyle = across(ctx, -28, 28, p.stone, p.stoneDeep);
  ctx.beginPath();
  ctx.rect(-27, -56, 54, 56);
  ctx.moveTo(11, 0);
  ctx.lineTo(11, -31);
  ctx.arc(0, -31, 11, 0, Math.PI, true);
  ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.fill("evenodd");
  ctx.fillStyle = p.stone;
  ctx.fillRect(-29, -66, 58, 8);
  ctx.fillRect(-21, -74, 42, 7);
  ctx.fillRect(-13, -79, 26, 5);
  ctx.fillStyle = p.stoneDeep;
  ctx.fillRect(-31, -58, 62, 2.4);
  ctx.fillRect(-23, -67, 46, 1.6);
  for (const side of [-1, 1]) {
    ctx.fillRect(side * 19.5 - 7.5, -24, 15, 1.6);
    ctx.fillRect(side * 19.5 - 3, -17, 6, 17);
  }
}

/** Ranks of marble shells. A gap is cut around each one, because a drawn outline is lost between the dots. */
export function lotusTemple(ctx: CanvasRenderingContext2D, p: Palette) {
  function petal(x: number, height: number, half: number, lean: number) {
    const shape = new Path2D();
    shape.moveTo(x - half * 0.8, 0);
    shape.bezierCurveTo(x - half * 1.5, -height * 0.45, x - half * 0.5 + lean, -height * 0.8, x + lean, -height);
    shape.bezierCurveTo(x + half * 0.5 + lean, -height * 0.8, x + half * 1.5, -height * 0.45, x + half * 0.8, 0);
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 3.4;
    ctx.stroke(shape);
    ctx.restore();
    ctx.fillStyle = across(ctx, x - half, x + half, p.marble, p.marbleDeep);
    ctx.fill(shape);
  }
  petal(0, 60, 13, 0);
  for (const side of [-1, 1]) petal(side * 20, 51, 11, side * 7);
  for (const side of [-1, 1]) petal(side * 41, 36, 11, side * 13);
  for (const side of [-1, 1]) petal(side * 12, 35, 9, side * 2);
  for (const side of [-1, 1]) petal(side * 60, 19, 11, side * 17);
  for (const side of [-1, 1]) petal(side * 31, 21, 10, side * 8);
  petal(0, 20, 10, 0);
  ctx.fillStyle = p.marbleDeep;
  ctx.fillRect(-74, -2.5, 148, 3.5);
}

export const CAR = 144;

export function metro(ctx: CanvasRenderingContext2D, p: Palette, cars: number) {
  for (let i = 0; i < cars; i++) {
    const x = i * CAR + 2;
    ctx.fillStyle = p.steel;
    ctx.beginPath();
    ctx.roundRect(x, 4, CAR - 4, 30, [i ? 2 : 16, i === cars - 1 ? 16 : 2, 2, 2]);
    ctx.fill();
    ctx.fillStyle = p.glass;
    for (let pane = 0; pane < 7; pane++) ctx.fillRect(x + 10 + pane * 18, 10, 12, 9);
    ctx.fillStyle = p.red;
    ctx.fillRect(x, 23, CAR - 4, 4.5);
    ctx.fillStyle = p.steelDeep;
    ctx.fillRect(x + 12, 34, 24, 4);
    ctx.fillRect(x + 104, 34, 24, 4);
  }
}

/** Puffs on a nearly level base. Dots thin out towards the top, where the light comes through. */
export function cloud(size: number, variant: number, p: Palette, density: number): Part {
  const width = size * 2.6;
  const height = size;
  const { canvas, ctx } = layer(width, height, density);
  const random = randomFrom(97 + variant * 13);
  stipple(ctx, { x: 0, y: 0, width, height }, 101 + variant, (c) => {
    const body = new Path2D();
    const puffs = 7;
    for (let i = 0; i < puffs; i++) {
      const at = (i + 0.5) / puffs;
      const r = height * (0.16 + 0.27 * Math.sin(Math.PI * at) * (0.7 + random() * 0.5));
      const x = width * (0.1 + 0.8 * at);
      const y = height * 0.9 - r - random() * height * 0.08;
      body.moveTo(x + r, y);
      body.arc(x, y, r, 0, 7);
      // Fill under the middle puffs only, so both ends stay round.
      if (i > 0 && i < puffs - 1) body.rect(x - r * 0.7, y, r * 1.4, height * 0.9 - y);
    }
    const light = c.createLinearGradient(0, 0, 0, height * 0.9);
    light.addColorStop(0, `${p.cloud}40`);
    light.addColorStop(1, `${p.cloud}e0`);
    c.fillStyle = light;
    c.fill(body);
  }, { cell: 2.6, dot: 0.4, fill: 0.9 });
  return { canvas, width, height };
}

type Part = { canvas: HTMLCanvasElement; width: number; height: number };
export type Plant = { size: number; stalk: Part; head: Part };

/** Everything above the collar bends, so the head is a part of its own. Distances are in plant sizes. */
const COLLAR = 1.42;
const NECK = 0.5;

/** A sunflower stippled at its final size, so a dot is the same size near or far. */
export function sunflowerPlant(size: number, variant: number, p: Palette, density: number): Plant {
  const width = size * 1.5;
  const height = size * 1.75;
  const middle = width / 2;
  const radius = size * 0.43;
  const style = { cell: size > 60 ? 2 : size > 30 ? 1.7 : 1.45, jitter: 0.5 };

  const stalk = layer(width, height, density);
  stipple(stalk.ctx, { x: 0, y: 0, width, height }, 31 + variant, (c) => {
    c.strokeStyle = p.leafDeep;
    c.lineWidth = Math.max(1.4, size * 0.05);
    c.beginPath();
    c.moveTo(middle, height);
    c.quadraticCurveTo(middle - size * 0.07, height - size * 0.8, middle, height - size * COLLAR);
    c.stroke();
    const leaves = [[1.2, 1, 0.46], [0.9, -1, 0.54], [0.6, 1, 0.6], [0.35, -1, 0.5]];
    for (const [up, side, span] of leaves) {
      const y = height - size * (up + 0.07 * Math.sin(variant * 4 + up * 8));
      const length = size * span * (0.9 + 0.2 * Math.sin(variant + up * 5));
      const tip = middle + side * length;
      c.fillStyle = across(c, middle, tip, p.leafDeep, p.leaf);
      c.beginPath();
      c.moveTo(middle, y);
      c.quadraticCurveTo(middle + side * length * 0.45, y - length * 0.62, tip, y - length * 0.05);
      c.quadraticCurveTo(middle + side * length * 0.5, y + length * 0.36, middle, y);
      c.fill();
    }
  }, style);

  const face = radius * 2.4;
  const head = layer(face, face, density);
  stipple(head.ctx, { x: 0, y: 0, width: face, height: face }, 67 + variant, (c) => {
    c.translate(face / 2, face / 2);
    c.rotate(Math.sin(variant) * 0.2);
    c.scale(0.82 + 0.16 * Math.sin(variant * 3), 1);
    for (const inner of [false, true]) {
      for (let i = 0; i < 17; i++) {
        const length = radius * (inner ? 0.96 : 1.06) * (1 + 0.07 * Math.sin(i * 7 + variant));
        c.save();
        c.rotate((i + (inner ? 0.5 : 0)) * 2 * Math.PI / 17 + Math.sin(i * 5 + variant) * 0.07);
        c.fillStyle = inner ? p.gold : p.deep;
        c.beginPath();
        c.moveTo(0, -radius * 0.3);
        c.quadraticCurveTo(-radius * 0.2, -length * 0.7, 0, -length);
        c.quadraticCurveTo(radius * 0.2, -length * 0.7, 0, -radius * 0.3);
        c.fill();
        c.restore();
      }
    }
    c.fillStyle = p.seed;
    c.beginPath();
    c.arc(0, 0, radius * 0.42, 0, 7);
    c.fill();
    c.fillStyle = p.deep;
    c.beginPath();
    c.arc(0, 0, radius * 0.17, 0, 7);
    c.fill();
  }, { ...style, fill: 1.2, dot: 0.46 });
  return {
    size,
    stalk: { canvas: stalk.canvas, width, height },
    head: { canvas: head.canvas, width: face, height: face },
  };
}

/** Where the head hangs, measured from the foot of the plant. A nod of 1 faces the ground. */
export function headOffset(size: number, variant: number, nod: number) {
  const side = variant % 2 ? 1 : -1;
  const bend = side * (0.14 + nod * 1.15);
  return { x: Math.sin(bend) * NECK * size, y: -(COLLAR + Math.cos(bend) * NECK) * size, side };
}

/** Draws with the foot of the plant at the origin. `open` grows the head after the stalk. */
export function drawPlant(ctx: CanvasRenderingContext2D, { size, stalk, head }: Plant, variant: number, nod: number, p: Palette, open = 1) {
  const at = headOffset(size, variant, nod);
  ctx.drawImage(stalk.canvas, -stalk.width / 2, -stalk.height, stalk.width, stalk.height);
  // The neck is a line of dots, like the rest of the drawing.
  const dot = Math.max(1, Math.min(1.9, size * 0.035));
  ctx.strokeStyle = p.leafDeep;
  ctx.lineCap = "round";
  ctx.lineWidth = dot;
  ctx.setLineDash([0.01, dot * 1.05]);
  ctx.beginPath();
  for (const edge of [-0.45, 0.45]) {
    ctx.moveTo(edge * dot, -COLLAR * size);
    ctx.quadraticCurveTo(edge * dot + at.x * 0.1, -(COLLAR + NECK * (0.6 + 0.5 * nod)) * size, at.x + edge * dot, at.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(at.side * nod * 0.5);
  ctx.scale(open, open * (1 - nod * 0.4));
  ctx.drawImage(head.canvas, -head.width / 2, -head.height / 2, head.width, head.height);
  ctx.restore();
}

/** A bee about 15px long, facing right. */
export function beeBody(density: number) {
  const { canvas, ctx } = layer(18, 12, density);
  stipple(ctx, { x: 0, y: 0, width: 18, height: 12 }, 89, (c) => {
    c.fillStyle = "#3a2413";
    c.beginPath();
    c.ellipse(8, 6, 6.5, 4, 0, 0, 7);
    c.arc(14, 5.4, 2.6, 0, 7);
    c.fill();
    c.fillStyle = "#f2a916";
    for (const x of [4, 8]) c.fillRect(x, 2, 2.3, 8);
  }, { cell: 1, dot: 0.56, jitter: 0.2, fill: 1.5 });
  return canvas;
}
