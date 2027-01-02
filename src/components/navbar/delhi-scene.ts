import {
  CAR, across, cloud, drawPlant, indiaGate, layer, lotusTemple, metro, palette, qutubMinar, randomFrom, stipple, sunflowerPlant,
  type Palette, type Plant,
} from "./delhi-art";

export type Spot = { x: number; y: number; z: number; size: number; variant: number; phase: number };
export type Scene = {
  width: number;
  height: number;
  density: number;
  still: HTMLCanvasElement;
  /** The nearest flowers, drawn live so they can move. Both themes give the same spots. */
  near: Spot[];
  plant: (size: number, variant: number) => Plant;
  /** The ground under a point, kept to the depths where a flower is drawn live. */
  ground: (x: number, y: number) => Pick<Spot, "x" | "y" | "z" | "size">;
  moon: { x: number; y: number };
  /** The daytime answer to the stars. `y` is fixed and the field lets them drift across. */
  clouds: (ReturnType<typeof cloud> & { y: number })[];
  train: { canvas: HTMLCanvasElement; width: number; height: number; y: number };
  palette: Palette;
  dark: boolean;
};

const NEAR = 3.2;

/** Flowers fall asleep one after another, and no two bow equally low. `night` runs from 0 to 1. */
export function nodOf(phase: number, night: number) {
  const t = Math.min(1, Math.max(0, night * 1.5 - phase / 12));
  return t * t * (3 - 2 * t) * (0.84 + 0.16 * Math.sin(phase * 3));
}

/** Builds the field in short steps, so the caller can spread the work over several frames. `margin` is the clear space beside the footer text. */
export function* buildScene(width: number, height: number, density: number, margin: number, dark: boolean): Generator<void, Scene> {
  const p = palette(dark);
  const { canvas: still, ctx } = layer(width, height, density);
  const small = width < 768;
  const scale = Math.min(1.15, Math.max(0.62, width / 1440));
  const horizon = height * 0.56;
  const bank = horizon + 30 * scale;
  const gap = 216 * scale;

  // The furrows and the flower rows share one perspective: z is 1 at the page edge and grows with distance.
  const groundY = (z: number) => horizon + height * 0.5 / z;
  const groundX = (x: number, z: number) => width * 0.52 + x / z + width * 0.1 * (1 - 1 / z) ** 3;

  // The moon hangs beside the text column where there is room, otherwise below it.
  const moon = margin > 100
    ? { x: width - margin + Math.min(80, margin / 2), y: height * 0.2 }
    : { x: width * 0.66, y: height * 0.43 };
  if (dark) {
    const { x, y } = moon;
    const r = 22 * scale;
    const stars = randomFrom(5);
    ctx.fillStyle = p.light;
    for (let i = 0; i < width / 9; i++) {
      ctx.globalAlpha = 0.15 + stars() * 0.5;
      ctx.beginPath();
      ctx.arc(stars() * width, stars() * horizon * 0.8, 0.5 + stars() * 0.6, 0, 7);
      ctx.fill();
    }
    stipple(ctx, { x: x - r, y: y - r, width: r * 2, height: r * 2 }, 3, (c) => {
      c.fillStyle = p.light;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      c.beginPath();
      c.arc(x - r * 0.42, y - r * 0.24, r * 0.92, 0, 7);
      c.fill();
    }, { cell: 1.7, alpha: 0.95 });
  } else {
    const x = width * (small ? 0.66 : 0.7);
    const r = 58 * scale;
    const y = horizon - 32 * scale;
    stipple(ctx, { x: x - r, y: y - r, width: r * 2, height: r * 2 }, 3, (c) => {
      const glow = c.createLinearGradient(0, y - r, 0, y + r);
      glow.addColorStop(0, p.light);
      glow.addColorStop(1, `${p.light}22`);
      c.fillStyle = glow;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }, { cell: 2.6, alpha: 0.62 });
  }
  yield;

  // Two hazy rows of buildings.
  for (const [row, alpha, tall, step] of [[0, 0.3, 52, 22], [1, 0.48, 34, 30]]) {
    const city = randomFrom(11 + row);
    const top = horizon - 64 * scale;
    stipple(ctx, { x: 0, y: top, width, height: horizon + 6 - top }, 13 + row, (c) => {
      for (let x = -10; x < width;) {
        const block = step * (0.6 + city() * 0.9) * scale;
        const rise = tall * scale * (0.35 + city() * 0.65) * (0.6 + 0.5 * Math.abs(Math.sin(x / width * 7 + tall)));
        c.fillStyle = across(c, x, x + block, p.city, `${p.city}77`);
        c.fillRect(x, horizon - rise, block - 1.5, rise + 6);
        if (city() > 0.6) c.fillRect(x + block * 0.3, horizon - rise - 5 * scale, block * 0.25, 5 * scale);
        x += block;
      }
    }, { cell: 2.5, alpha, clear: 0, fill: 0.85 });
    yield;
  }
  if (dark) {
    const lights = randomFrom(17);
    ctx.fillStyle = p.glass;
    for (let i = 0; i < width / 13; i++) {
      ctx.globalAlpha = 0.25 + lights() * 0.45;
      ctx.fillRect(lights() * width, horizon - (4 + lights() * 22) * scale, 1.3, 1.3);
    }
    ctx.globalAlpha = 1;
  }

  const monuments = [
    // The tallest one reaches the last line of text, so it stands in the margin.
    { at: small ? 0.16 : margin > 60 ? Math.min(0.17, (margin - 24 * scale) / width) : 0.17, size: 1.15, half: 15, tall: 142, paint: qutubMinar },
    { at: 0.45, size: 1.15, half: 33, tall: 82, paint: indiaGate },
    { at: small ? 0.84 : 0.85, size: small ? 1.05 : 1.3, half: 80, tall: 64, paint: lotusTemple },
  ];
  for (const { at, size, half, tall, paint } of monuments) {
    const unit = size * scale;
    const x = width * at;
    stipple(ctx, { x: x - half * unit, y: horizon - tall * unit, width: half * 2 * unit, height: (tall + 2) * unit }, 23, (c) => {
      c.translate(x, horizon + 1);
      c.scale(unit, unit);
      paint(c, p);
    }, { cell: Math.max(0.95, 1.3 * Math.min(1, scale)), dot: 0.5, jitter: 0.35, alpha: 0.95 });
    yield;
  }

  const grove = randomFrom(41);
  stipple(ctx, { x: 0, y: horizon - 34 * scale, width, height: 44 * scale }, 43, (c) => {
    for (let i = 0; i < width / 24; i++) {
      const x = grove() * width;
      const r = (7 + grove() * 9) * scale;
      for (let leaf = 0; leaf < 16; leaf++) {
        const turn = grove() * 7;
        const reach = Math.sqrt(grove()) * r;
        const y = horizon + 4 - r * 0.75 + Math.sin(turn) * reach * 0.7;
        c.fillStyle = y < horizon + 4 - r * 0.8 ? p.tree : p.treeDeep;
        c.globalAlpha = 0.75;
        c.beginPath();
        c.arc(x + Math.cos(turn) * reach * 1.25, y, r * 0.36, 0, 7);
        c.fill();
      }
    }
  }, { cell: 2.3, alpha: 0.6, fill: 0.8, clear: 0.9 });
  yield;

  // The Yamuna, then reeds along the near bank.
  ctx.clearRect(0, horizon + 5, width, height);
  const water = randomFrom(47);
  ctx.fillStyle = p.water;
  ctx.globalAlpha = 0.55;
  for (let y = horizon + 8; y < bank; y += 3.1) {
    for (let x = 0; x < width; x += 3.4) {
      if (Math.sin(x / 38 + y * 1.7) + Math.sin(x / 97 - y) > 0.25 + water() * 0.7) ctx.fillRect(x + water() * 2, y, 2.4, 0.9);
    }
  }
  const deck = horizon - 15 * scale;
  stipple(ctx, { x: 0, y: deck, width, height: 31 * scale }, 53, (c) => {
    c.fillStyle = p.steelDeep;
    c.fillRect(0, deck, width, 4.5 * scale);
    for (let x = 40 * scale; x < width; x += 108 * scale) {
      c.fillRect(x - 3 * scale, deck, 6 * scale, 30 * scale);
      c.fillRect(x - 9 * scale, deck + 4 * scale, 18 * scale, 3 * scale);
    }
  }, { cell: 1.9, alpha: 0.7, clear: 0.8 });
  const reeds = randomFrom(59);
  ctx.lineWidth = 0.9;
  ctx.globalAlpha = 0.6;
  for (let i = 0; i < width / 5; i++) {
    const x = reeds() * width;
    const tall = (5 + reeds() * 13) * scale * (Math.sin(x / 70) > -0.1 ? 1 : 0.35);
    ctx.strokeStyle = reeds() < 0.5 ? p.leaf : p.leafDeep;
    ctx.beginPath();
    ctx.moveTo(x, bank + 2);
    ctx.quadraticCurveTo(x, bank - tall * 0.6, x + (reeds() - 0.5) * 7, bank - tall);
    ctx.stroke();
  }
  yield;

  // Dotted furrows.
  const soil = randomFrom(61);
  let steps = 0;
  for (let z = 1; z < 11 && groundY(z) > bank; z *= 1.0085) {
    const y = groundY(z);
    const count = Math.ceil(width * z / gap) + 2;
    const fade = Math.min(1, 1.5 / z + 0.22);
    const radius = Math.max(0.55, 1.45 / Math.sqrt(z));
    for (let i = -count; i < count; i++) {
      for (const offset of [-0.34, -0.2, 0.2, 0.34, 0.5]) {
        const x = groundX((i + offset) * gap, z);
        if (x < -3 || x > width + 3 || soil() < 0.22) continue;
        ctx.globalAlpha = fade * (offset === 0.5 ? 0.5 : 0.78);
        ctx.fillStyle = soil() < 0.2 ? p.leaf : p.soil;
        ctx.beginPath();
        ctx.arc(x + (soil() - 0.5) * 2, y + (soil() - 0.5) * 2, radius, 0, 7);
        ctx.fill();
      }
    }
    if (++steps % 40 === 0) yield;
  }

  const sizeAt = (z: number) => Math.max(7, Math.round(80 * scale / z / 3) * 3);
  const placing = randomFrom(71);
  const placed: Spot[] = [];
  for (let z = 9.5; z > 1.02; z -= Math.max(0.34, z * 0.12)) {
    const count = Math.ceil(width * z / gap) + 2;
    for (let i = -count; i < count; i++) {
      const depth = z * (1 + (placing() - 0.5) * 0.05);
      const x = groundX(i * gap + (placing() - 0.5) * 34 * scale, depth);
      const missing = placing() < 0.16;
      const variant = Math.floor(placing() * 5);
      const phase = placing() * 6;
      if (!missing && x > -70 && x < width + 70) placed.push({ x, y: groundY(depth), z: depth, size: sizeAt(depth), variant, phase });
    }
  }
  placed.sort((a, b) => b.z - a.z);
  const plants = new Map<number, Plant>();
  function plant(size: number, variant: number) {
    const key = size * 8 + variant;
    let found = plants.get(key);
    if (!found) plants.set(key, found = sunflowerPlant(size, variant, p, density));
    return found;
  }
  for (const spot of placed) {
    const known = plants.size;
    const drawing = plant(spot.size, spot.variant);
    if (plants.size > known) yield;
    if (spot.z < NEAR) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, 0.3 + 1.5 / spot.z);
    ctx.translate(spot.x, spot.y);
    drawPlant(ctx, drawing, spot.variant, nodOf(spot.phase, dark ? 1 : 0), p);
    ctx.restore();
  }
  function ground(x: number, y: number) {
    const z = Math.min(NEAR - 0.05, Math.max(1.04, height * 0.5 / Math.max(1, y - horizon)));
    return { x: Math.min(width - 12, Math.max(12, x)), y: groundY(z), z, size: sizeAt(z) };
  }

  const clouds: Scene["clouds"] = [];
  if (!dark) {
    for (const [i, [size, y]] of [[58, 0.05], [38, 0.24], [48, 0.13], [32, 0.02]].entries()) {
      if (small && i > 2) break;
      clouds.push({ ...cloud(size * Math.max(0.75, scale), i, p, density), y: height * y });
      yield;
    }
  }

  const unit = 0.56 * scale;
  const cars = small ? 4 : 6;
  const train = { width: CAR * cars * unit, height: 40 * unit, y: deck - 37 * unit };
  const body = layer(train.width, train.height, density);
  stipple(body.ctx, { x: 0, y: 0, width: train.width, height: train.height }, 83, (c) => {
    c.scale(unit, unit);
    metro(c, p, cars);
  }, { cell: 1.05, dot: 0.58, fill: 1.5, jitter: 0.2 });

  return { width, height, density, clouds, still, near: placed.filter(({ z }) => z < NEAR), plant, ground, moon, train: { canvas: body.canvas, ...train }, palette: p, dark };
}
