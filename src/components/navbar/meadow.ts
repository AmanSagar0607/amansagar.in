import { drawLeaf, drawSunflower, flowerHead } from "../studio/sunflower";
import { createSky, fireflies } from "./meadow-sky";
import { drawDelhi } from "./meadow-delhi";
import { gardenArt, gardenDensity, watchGardenZoom } from "../studio/garden-art";
import { metroSound } from "./metro-sound";

type Point = { x: number; y: number };

export function meadow(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const art = gardenArt(schedule);
  const sound = metroSound();
  const sky = createSky(art.sprite);
  const root = document.documentElement;
  const dark = () => Number(root.classList.contains("dark"));
  let night = dark();
  let targetNight = night;
  let seed = 314159;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sunflower = art.sprite(240, 240, (c) => {
    c.translate(120, 120);
    drawSunflower(c, 119);
  });
  const leaf = art.sprite(240, 240, (c) => {
    c.translate(120, 120);
    c.scale(6, 6);
    drawLeaf(c, "#537733", "#a0ba51");
  });
  const tufts = Array.from({ length: 24 }, (_, index) => art.sprite(288, 288, (c) => {
    seed = 314159 + index;
    c.scale(1.5, 1.5);
    c.translate(96, 192);
    const lean = random() * 36 - 18;
    for (let i = 0; i < 48; i++) {
      const x = random() * 54 - 27;
      const tip = x * 1.65 + lean + 50 * (random() - 0.5);
      const h = 45 + random() * 134;
      const color = c.createLinearGradient(x, 0, tip, -h);
      color.addColorStop(0, "#0b1d10");
      color.addColorStop(0.55, ["#163a1c", "#28481b", "#385823"][index % 3]);
      color.addColorStop(1, ["#aec656", "#86aa43", "#527936", "#416834", "#769443"][i % 5]);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x - 3, 0);
      c.quadraticCurveTo(x - 2, -h * 0.58, tip, -h);
      c.quadraticCurveTo(x + 2, -h * 0.59, x + 3, 0);
      c.fill();
    }
  }));

  // Stagger the flower heads along the edge of the grass, leaving a gap in the middle.
  const wild = [
    [0.06, 0.88], [0.17, 0.77], [0.29, 0.95], [0.39, 0.83],
    [0.57, 0.91], [0.72, 0.79], [0.8, 0.94], [0.94, 0.86],
  ].map(([x, y]) => ({ x, y, born: -1, lean: 0, velocity: 0 }));
  const mobile = [wild[1], wild[3], wild[5], wild[7]];
  const planted: typeof wild = [];
  const visitors = [
    { bee: false, clock: 0, period: 10, rest: 4, x: 0, y: 0 },
    { bee: true, clock: 8, period: 6.5, rest: 3, x: 0, y: 0 },
    { bee: true, clock: 19, period: 7, rest: 3, x: 0, y: 0 },
  ];
  let width = 0;
  let height = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = false;
  let pointer: Point | undefined;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  type Tuft = Point & { size: number; image: HTMLCanvasElement; bend: number; speed: number };
  let rows: Tuft[][] = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    const density = gardenDensity(width, height);
    const pixelsWide = Math.round(width * density);
    const pixelsHigh = Math.round(height * density);
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
    ctx.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
    seed = 519;
    rows = Array.from({ length: 7 }, (_, row) => {
      const group: Tuft[] = [];
      for (let x = -30; x < width + 40; x += 4 + random() * 8) {
        const y = height * (0.74 + row * 0.055 + random() * 0.04);
        const size = height * (0.15 + random() * 0.11 + 0.035 * Math.sin(x / 46 + row));
        group.push({ x, y, size, image: tufts[Math.floor(random() * tufts.length)], bend: 0, speed: 0 });
      }
      return group;
    });
    schedule();
  }

  function breeze(x: number) {
    if (reduced.matches) return 0;
    return (1 - night * 0.55) * (0.055 * Math.sin(time * 2 - x / 91) + 0.12 * Math.sin(time * 1.1 - x / 240));
  }

  function push(x: number, y: number) {
    if (!pointer || reduced.matches) return 0;
    const dx = x - pointer.x;
    return Math.tanh(dx / 14) * Math.max(0, 1 - Math.hypot(dx, y - pointer.y) / 115);
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!reduced.matches && now - last < 32) return schedule();
    const elapsed = last ? Math.max(0, (now - last) / 1000) : 0;
    const dt = Math.min(0.05, elapsed);
    last = now;
    if (!reduced.matches) time += elapsed;
    ctx.clearRect(0, 0, width, height);
    if (!width || !height) return;
    const step = dt / 1.5;
    night = reduced.matches ? targetNight : night + Math.max(-step, Math.min(step, targetNight - night));
    sky.draw(ctx, width, height, time, night);
    drawDelhi(ctx, width, height, reduced.matches ? 6 : time, night);
    if (reduced.matches) sound.pause();
    else sound.update(time);
    const ground = ctx.createLinearGradient(0, height * 0.54, 0, height * 0.69);
    ground.addColorStop(0, "#39522a00");
    ground.addColorStop(1, "#263a1e");
    ctx.fillStyle = ground;
    ctx.fillRect(0, height * 0.54, width, height * 0.46);
    const flowers = [...(width > 760 ? wild : mobile), ...planted].sort((a, b) => a.y - b.y);
    const perches: Point[] = [];
    let next = 0;
    for (const row of rows) {
      for (const tuft of row) {
        const { x, y, size } = tuft;
        const force = push(x, y - size * 0.65);
        tuft.speed += ((force - tuft.bend) * 140 - tuft.speed * 16) * dt;
        tuft.bend += tuft.speed * dt;
        const lean = breeze(x + y) + (reduced.matches ? 0 : tuft.bend);
        ctx.save();
        ctx.translate(x, y);
        ctx.transform(1, 0, -lean, 1 - Math.abs(lean) * 0.31, 0, 0);
        ctx.drawImage(tuft.image, -size / 2, -size, size, size);
        ctx.restore();
      }
      while (next < flowers.length && flowers[next].y <= row[0].y / height) {
        const flower = flowers[next++];
        const x = flower.x * width;
        const y = flower.y * height;
        const growth = reduced.matches || flower.born < 0 ? 1 : Math.min(1, Math.max(0, (now - flower.born) / 620));
        const length = height * (0.275 + Math.sin(flower.x * 67) * 0.04) * growth;
        const nod = night * night * (3 - 2 * night) * (0.84 + 0.16 * Math.sin(flower.x * 51));
        const direction = Math.cos(flower.x * 33) > 0 ? 1 : -1;
        const headX = length * direction * 0.22 * nod;
        const headY = -length * (1 - 0.19 * nod);
        const target = breeze(x + y) * 0.62 - push(x + headX, y + headY) * 0.31;
        flower.velocity += ((target - flower.lean) * 65 - flower.velocity * 11) * dt;
        flower.lean += flower.velocity * dt;
        const tilt = reduced.matches ? 0 : flower.lean;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt);
        ctx.strokeStyle = "#617e34";
        ctx.lineWidth = length * 0.032 + 0.1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-0.04 * length, -length * 0.52, 0, -length * (0.85 + 0.18 * nod), headX, headY);
        ctx.stroke();
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(-length * 0.02, -length * (0.5 + side * 0.1));
          ctx.rotate(side * (1.05 + 0.6 * nod) + tilt);
          const extent = length * 0.72;
          ctx.drawImage(leaf, -extent / 2, -extent / 2, extent, extent);
          ctx.restore();
        }
        ctx.translate(headX, headY);
        if (flower.born < 0) {
          perches.push({
            x: x + Math.cos(tilt) * headX - Math.sin(tilt) * headY,
            y: y + Math.sin(tilt) * headX + Math.cos(tilt) * headY - length * 0.14,
          });
        }
        ctx.rotate(-direction * nod * 0.34);
        flowerHead(ctx, sunflower, length * 0.51, tilt + flower.x * 38, nod);
        ctx.restore();
      }
    }
    if (night > 0) {
      ctx.save();
      ctx.globalAlpha = night;
      const shade = ctx.createLinearGradient(0, height * 0.4, 0, height);
      shade.addColorStop(0, "#08152a30");
      shade.addColorStop(1, "#031329b8");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
      fireflies(ctx, width, height, time, reduced.matches ? undefined : pointer);
      ctx.restore();
    }
    if (perches.length > 1 && !reduced.matches && night < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - night;
      perches.sort((a, b) => a.x - b.x);
      for (const visitor of visitors) {
        visitor.clock += dt;
        const { period, rest } = visitor;
        const visit = Math.floor(visitor.clock / period);
        // Reverse at the last flower instead of flying across the whole screen.
        const end = perches.length - 1;
        const index = (n: number) => end - Math.abs(end - (n % (end * 2)));
        const from = perches[index(visit)];
        const to = perches[index(visit + 1)];
        const phase = visitor.clock % period;
        if (phase < rest && pointer && Math.hypot(pointer.x - from.x, pointer.y - from.y) < 52) {
          visitor.clock += rest - phase;
        }
        const t = Math.max(0, (visitor.clock % period - rest) / (period - rest));
        const flight = Math.sin(Math.PI * t);
        const progress = t * t * (3 - 2 * t);
        const lift = (visitor.bee ? 0.14 : 0.27) * height;
        visitor.x = from.x + (to.x - from.x) * progress + flight * 18 * Math.sin(12 * t);
        visitor.y = from.y + (to.y - from.y) * progress - flight * lift * (0.86 + 0.14 * Math.sin(t * 25));
        ctx.save();
        ctx.translate(visitor.x, visitor.y);
        if (visitor.bee) bee(ctx, time, flight, to.x > from.x);
        else butterfly(ctx, time, flight, height);
        ctx.restore();
      }
      ctx.restore();
    }
    if (!reduced.matches) schedule();
  }

  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function move(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function leave() { pointer = undefined; }
  function release(event: PointerEvent) {
    if (event.pointerType === "touch") leave();
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    restartClock();
  });
  function restartClock() {
    last = 0;
    if (reduced.matches || document.hidden || !visible) sound.pause();
    schedule();
  }
  const theme = new MutationObserver(() => {
    targetNight = dark();
    if (!visible || document.hidden) night = targetNight;
    schedule();
  });
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  const size = new ResizeObserver(resize);
  const stopZoom = watchGardenZoom(resize);
  size.observe(canvas);
  viewport.observe(canvas);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", leave);
  canvas.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", restartClock);
  reduced.addEventListener("change", restartClock);
  canvas.addEventListener("contextrestored", resize);
  let count = 0;
  return {
    plant(point?: Point) {
      const rect = canvas.getBoundingClientRect();
      if (!width || !height) return;
      if (point && !reduced.matches && night > 0.5 &&
        Math.hypot(point.x - rect.left - width * 0.78, point.y - rect.top - height * 0.23) < 26) {
        sky.shoot(time);
        return;
      }
      if (point && !reduced.matches && night < 0.5) {
        const insect = visitors.find(v => Math.hypot(point.x - rect.left - v.x, point.y - rect.top - v.y) < 18);
        if (insect) {
          insect.clock += Math.max(0, insect.rest - insect.clock % insect.period);
          return;
        }
      }
      const x = point ? (point.x - rect.left) / width : 0.2 + (count++ * 0.618 % 1) * 0.6;
      const y = point ? (point.y - rect.top) / height + 0.275 : 0.82;
      if (planted.length >= 24) planted.shift();
      planted.push({ x: Math.max(0.05, Math.min(0.95, x)), y: Math.max(0.74, Math.min(0.98, y)), born: performance.now(), lean: 0, velocity: 0 });
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      art.dispose();
      sound.dispose();
      stopZoom();
      viewport.disconnect();
      theme.disconnect();
      size.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", restartClock);
      reduced.removeEventListener("change", restartClock);
      canvas.removeEventListener("contextrestored", resize);
    },
  };
}

function bee(ctx: CanvasRenderingContext2D, time: number, flight: number, right: boolean) {
  ctx.scale(right ? 1 : -1, 1);
  ctx.rotate(0.3 - flight * 0.55);
  ctx.fillStyle = "#352013";
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 3.6, 0, 0, 7);
  ctx.arc(5, -1, 2.6, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#ffbc29";
  ctx.fillRect(-3.6, -2.9, 2, 5.8);
  ctx.fillRect(0, -3.3, 2, 6.6);
  ctx.fillStyle = "rgba(246,253,255,.83)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-1 + side * 1.7, -4, 2.2, 4.3, side * 0.62 + flight * Math.sin(time * 62), 0, 7);
    ctx.fill();
  }
}

function butterfly(ctx: CanvasRenderingContext2D, time: number, flight: number, height: number) {
  ctx.rotate(0.24 + flight * Math.sin(time * 3) * 0.5);
  const scale = Math.min(1.12, height / 260);
  ctx.scale(scale, scale);
  const flutter = Math.min(1, flight * 5);
  const spread = (1 - flutter) * (0.46 + 0.23 * Math.sin(time * 2)) + flutter * (0.62 + 0.36 * Math.sin(time * 31));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * spread, 1);
    ctx.fillStyle = "#241c19";
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.bezierCurveTo(5, -19, 25, -23, 13, -7);
    ctx.bezierCurveTo(18, 2, 5, 5, 0, -2);
    ctx.fill();
    ctx.fillStyle = "#ff9734";
    ctx.beginPath();
    ctx.moveTo(1, -3);
    ctx.quadraticCurveTo(8, -15, 14, -15);
    ctx.quadraticCurveTo(13, -8, 1, -3);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7, -3, 5, 2.7, -0.32, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#fff4cc";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(15.7 - i, -15 + i * 3, 0.8, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = "#271911";
  ctx.beginPath();
  ctx.ellipse(0, -5, 1.4, 6, 0, 0, 7);
  ctx.fill();
}
