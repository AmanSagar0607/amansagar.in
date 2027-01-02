import { canvasDensity, watchZoom } from "./canvas-density";
import { beeBody, drawPlant, headOffset } from "./delhi-art";
import { buildScene, nodOf, type Scene, type Spot } from "./delhi-scene";
import { crossingInterval, crossingSeconds, metroSound } from "./metro-sound";

const FRAME_MS = 32;
const SLICE_MS = 7;
const FADE_SECONDS = 1.2;
const DUSK_SECONDS = 3;
const GROW_SECONDS = 1.1;
const STAR_SECONDS = 1.3;
const REST_SECONDS = 4.5;
const FLY_SECONDS = 3;
const MAX_PLANTED = 24;

type Point = { x: number; y: number };
type Motion = { lean: number; speed: number; age: number };
type Flower = Spot & { motion: Motion };
/** Stored relative to the canvas, so a planted flower survives a resize. */
type Seedling = { across: number; down: number; variant: number; phase: number; motion: Motion };

const ease = (t: number) => t * t * (3 - 2 * t);

/** The still canvas holds the painted field and is only touched when it changes. The live one holds what moves. */
export function delhiField(still: HTMLCanvasElement, live: HTMLCanvasElement, surface: HTMLElement, moonButton: HTMLElement) {
  const column = still.closest("footer")?.querySelector("#socials");
  const ground = still.getContext("2d")!;
  const moving = live.getContext("2d")!;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sound = metroSound();
  const isDark = () => root.classList.contains("dark");

  let scene: Scene | undefined;
  /** Day and night are both kept ready, so the field changes in the same frame as the page. */
  let scenes: { day?: Scene; night?: Scene } = {};
  let fade = 0;
  let building = 0;
  let frame = 0;
  let waiting = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let width = 0;
  let height = 0;
  let density = 1;
  /** The size being built. The shown size follows once a scene is ready. */
  let goal = { width: 0, height: 0, density: 1, margin: 0 };

  let night = Number(isDark());
  let pointer: Point | undefined;
  let flowers: Flower[] = [];
  let wild: Motion[] = [];
  const planted: Seedling[] = [];
  let sown = 0;
  let starAge = Infinity;
  let beeSprite: HTMLCanvasElement | undefined;
  const bee = { from: -1, to: -1, clock: 0 };

  /** Merge the planted flowers into the field, farthest first. */
  function arrange() {
    if (!scene) return;
    const { near } = scene;
    const [from, to] = [flowers[bee.from]?.motion, flowers[bee.to]?.motion];
    if (wild.length !== near.length) wild = near.map(() => ({ lean: 0, speed: 0, age: Infinity }));
    flowers = near.map((spot, i) => ({ ...spot, motion: wild[i] }));
    for (const { across, down, variant, phase, motion } of planted) {
      flowers.push({ ...scene.ground(across * width, down * height), variant, phase, motion });
    }
    flowers.sort((a, b) => b.z - a.z);
    // The list has moved, so find the bee's flowers again.
    bee.from = flowers.findIndex(({ motion }) => motion === from);
    bee.to = flowers.findIndex(({ motion }) => motion === to);
    if (bee.to < 0) bee.from = -1;
  }

  function headOf(flower: Flower): Point {
    const head = headOffset(flower.size, flower.variant, nodOf(flower.phase, night));
    return { x: flower.x + head.x - flower.motion.lean * head.y, y: flower.y + head.y };
  }

  function moveFlowers(elapsed: number) {
    const wind = 0.035 - 0.017 * night;
    for (const flower of flowers) {
      const { motion, x, phase } = flower;
      motion.age += elapsed;
      let target = wind * (Math.sin(time * 1.1 - x / 190 + phase * 0.25) + 0.35 * Math.sin(time * 2.3 + phase));
      if (pointer) {
        const head = headOf(flower);
        const dx = head.x - pointer.x;
        // Measured along the whole stalk, so brushing the leaves moves a flower too.
        const dy = pointer.y < head.y ? head.y - pointer.y : Math.max(0, pointer.y - flower.y);
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / (50 + flower.size));
        target += Math.tanh(dx / 16) * near * near * 0.42;
      }
      motion.speed += ((target - motion.lean) * 60 - motion.speed * 9) * elapsed;
      motion.lean += motion.speed * elapsed;
    }
  }

  function nextPerch(from: number) {
    const here = flowers[from];
    const choices = flowers.flatMap((flower, i) => {
      if (i === from || flower.size < 30 || flower.motion.age < GROW_SECONDS || flower.x < 20 || flower.x > width - 20) return [];
      return [{ i, far: here ? Math.abs(Math.hypot(flower.x - here.x, flower.y - here.y) - 170) : 0 }];
    });
    choices.sort((a, b) => a.far - b.far);
    return choices[Math.floor(Math.random() * Math.min(4, choices.length))]?.i ?? from;
  }

  function drawBee(elapsed: number, unit: number) {
    if (bee.from < 0) {
      bee.from = nextPerch(-1);
      bee.to = nextPerch(bee.from);
      bee.clock = 0;
    }
    if (bee.from < 0 || bee.to < 0) return;
    bee.clock += elapsed;
    const from = headOf(flowers[bee.from]);
    const to = headOf(flowers[bee.to]);
    if (bee.clock < REST_SECONDS && pointer && Math.hypot(pointer.x - from.x, pointer.y - from.y) < 48) bee.clock = REST_SECONDS;
    const t = Math.min(1, Math.max(0, (bee.clock - REST_SECONDS) / FLY_SECONDS));
    const air = Math.sin(Math.PI * t);
    const x = from.x + (to.x - from.x) * ease(t) + air * 16 * Math.sin(t * 11);
    const y = from.y + (to.y - from.y) * ease(t) - air * (46 + 8 * Math.sin(t * 23));
    if (t === 1) {
      bee.from = bee.to;
      bee.to = nextPerch(bee.from);
      bee.clock = 0;
    }
    beeSprite ??= beeBody(4);
    moving.save();
    moving.setTransform(unit, 0, 0, unit, x * unit, y * unit);
    moving.globalAlpha = 1 - night;
    moving.scale(to.x < from.x ? -1 : 1, 1);
    moving.rotate(-0.25 * air);
    moving.drawImage(beeSprite, -9, -6, 18, 12);
    moving.fillStyle = "#c9dbe2d9";
    for (const side of [-1, 1]) {
      moving.beginPath();
      moving.ellipse(side * 2 - 1, -5, 2.2, 4.4, side * 0.55 + (t > 0 ? 0.5 * Math.sin(time * 60) : 0), 0, 7);
      moving.fill();
    }
    moving.restore();
  }

  function drawStar(from: Scene, unit: number) {
    const t = starAge / STAR_SECONDS;
    if (t >= 1 || night < 0.5) return;
    moving.setTransform(unit, 0, 0, unit, 0, 0);
    moving.fillStyle = from.palette.light;
    const span = Math.min(420, width * 0.6);
    for (let i = 0; i < 26; i++) {
      const at = ease(t) - i * 0.011;
      if (at < 0) break;
      moving.globalAlpha = Math.sin(Math.PI * t) * (1 - i / 26);
      moving.beginPath();
      moving.arc(from.moon.x - 20 - at * span, from.moon.y + 4 + at * span * 0.3, 1.7 * (1 - i / 34), 0, 7);
      moving.fill();
    }
  }

  function paintStill() {
    ground.setTransform(1, 0, 0, 1, 0, 0);
    ground.clearRect(0, 0, still.width, still.height);
    if (scene) {
      ground.globalAlpha = fade;
      ground.drawImage(scene.still, 0, 0, still.width, still.height);
    }
    ground.globalAlpha = 1;
  }

  function paintLive(from: Scene, alpha: number, unit: number) {
    const { train } = from;
    moving.setTransform(unit, 0, 0, unit, 0, 0);
    moving.globalAlpha = alpha;
    // Spread evenly, and wrapped once the whole cloud has left.
    const sky = width + 220;
    from.clouds.forEach((cloud, i) => {
      const x = ((i * 0.618 + 0.16) % 1 * sky + time * (2.2 + i * 0.5)) % sky - 190;
      moving.globalAlpha = alpha * 0.62;
      moving.drawImage(cloud.canvas, x, cloud.y, cloud.width, cloud.height);
    });
    moving.globalAlpha = alpha;
    const crossing = reduced.matches ? 0.55 : (time % crossingInterval) / crossingSeconds;
    if (crossing < 1) moving.drawImage(train.canvas, (width + train.width) * crossing - train.width, train.y, train.width, train.height);
    if (!from.dark) {
      moving.strokeStyle = from.palette.bird;
      moving.lineWidth = 1.1;
      moving.globalAlpha = alpha * 0.8;
      moving.beginPath();
      const lead = width * 1.05 - (time * 7 + width * 0.25) % (width * 1.2);
      for (let i = 0; i < 5; i++) {
        const x = lead + i * 17;
        const y = height * 0.41 + Math.abs(i - 2) * 6;
        const wing = Math.sin(time * 4 + i) * 2 - 2;
        moving.moveTo(x - 6, y + wing);
        moving.quadraticCurveTo(x - 2, y - 2, x, y);
        moving.quadraticCurveTo(x + 2, y - 2, x + 6, y + wing);
      }
      moving.stroke();
      moving.globalAlpha = alpha;
    }
    for (const { x, y, size, variant, phase, motion } of flowers) {
      const age = reduced.matches ? 1 : Math.min(1, motion.age / GROW_SECONDS);
      const grown = unit * (1 - (1 - age) ** 3);
      const open = ease(Math.max(0, age * 1.6 - 0.6));
      moving.setTransform(grown, 0, -motion.lean * grown, grown, x * unit, y * unit);
      drawPlant(moving, from.plant(size, variant), variant, nodOf(phase, night), from.palette, open);
    }
  }

  /** Paints the live canvas as it stands, without moving time on. */
  function paintMoving() {
    moving.setTransform(1, 0, 0, 1, 0, 0);
    moving.globalAlpha = 1;
    moving.clearRect(0, 0, live.width, live.height);
    if (scene) paintLive(scene, fade, live.width / width);
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || !scene) return;
    if (!reduced.matches && now - last < FRAME_MS) return schedule();
    const elapsed = last ? (now - last) / 1000 : 0;
    const step = Math.min(0.05, elapsed);
    last = now;
    if (fade < 1) {
      fade = reduced.matches ? 1 : Math.min(1, fade + step / FADE_SECONDS);
      paintStill();
    }
    const dusk = Number(scene.dark);
    if (reduced.matches) {
      night = dusk;
      paintMoving();
      sound.pause();
      return;
    }
    time += elapsed;
    night += Math.max(-step / DUSK_SECONDS, Math.min(step / DUSK_SECONDS, dusk - night));
    starAge += step;
    moveFlowers(step);
    paintMoving();
    const unit = live.width / width;
    if (night < 1) drawBee(step, unit);
    drawStar(scene, unit);
    sound.update(time);
    schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  /** Swaps in the scene for the current theme at once: the page's own reveal is the transition. */
  function show() {
    const next = isDark() ? scenes.night : scenes.day;
    if (next === scene) return;
    // Without a scene for this theme yet, show bare paper and let the field fade in when it is ready.
    if (!next || !scene) fade = 0;
    scene = next;
    if (next) {
      ({ width, height, density } = next);
      const pixelsWide = Math.round(width * density);
      const pixelsHigh = Math.round(height * density);
      for (const canvas of [still, live]) {
        if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
        if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
      }
      moonButton.style.left = `${next.moon.x}px`;
      moonButton.style.top = `${next.moon.y}px`;
      arrange();
    }
    paintStill();
    paintMoving();
    schedule();
  }

  /** Builds whichever theme is missing, the visible one first, in slices between frames. */
  function prepare() {
    if (building || !goal.width) return;
    const first = isDark();
    const dark = scenes[first ? "night" : "day"] ? !first : first;
    const name = dark ? "night" : "day";
    if (scenes[name]) return;
    const steps = buildScene(goal.width, goal.height, goal.density, goal.margin, dark);
    function advance() {
      const until = performance.now() + SLICE_MS;
      let step = steps.next();
      while (!step.done && performance.now() < until) step = steps.next();
      if (!step.done) {
        building = requestAnimationFrame(advance);
        return;
      }
      building = 0;
      scenes[name] = step.value;
      if (dark === isDark()) show();
      prepare();
    }
    building = requestAnimationFrame(advance);
  }

  function build() {
    const box = still.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const sharp = canvasDensity(box.width, box.height);
    const text = column?.getBoundingClientRect();
    const margin = text ? Math.round(Math.min(text.left - box.left, box.right - text.right)) : 0;
    if (box.width === goal.width && box.height === goal.height && sharp === goal.density && margin === goal.margin) return;
    cancelAnimationFrame(building);
    building = 0;
    scenes = {};
    goal = { width: box.width, height: box.height, density: sharp, margin };
    prepare();
  }
  function rebuild() {
    clearTimeout(waiting);
    waiting = window.setTimeout(build, 160);
  }
  function restart() {
    last = 0;
    if (reduced.matches || document.hidden || !visible) sound.pause();
    if (!document.hidden && scene) paintStill();
    schedule();
  }

  function locate(event: { clientX: number; clientY: number }): Point {
    const box = still.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  const move = (event: PointerEvent) => { pointer = locate(event); };
  const leave = () => { pointer = undefined; };
  const release = (event: PointerEvent) => { if (event.pointerType === "touch") leave(); };

  // Build a little before the footer is reached, and not at all for visitors who never scroll down.
  let wanted = false;
  const approach = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    wanted = true;
    approach.disconnect();
    build();
  }, { rootMargin: "1200px 0px" });
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    restart();
  });
  const resized = () => { if (wanted) rebuild(); };
  const size = new ResizeObserver(resized);
  const theme = new MutationObserver(() => {
    if (!wanted) return;
    show();
    prepare();
  });
  const stopZoom = watchZoom(resized);
  const events = new AbortController();
  const { signal } = events;
  approach.observe(still);
  viewport.observe(still);
  size.observe(still);
  // The layout switch changes the text column without changing the canvas.
  if (column) size.observe(column);
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  surface.addEventListener("pointermove", move, { signal });
  surface.addEventListener("pointerdown", move, { signal });
  surface.addEventListener("pointerup", release, { signal });
  surface.addEventListener("pointercancel", leave, { signal });
  surface.addEventListener("pointerleave", leave, { signal });
  document.addEventListener("visibilitychange", restart, { signal });
  reduced.addEventListener("change", restart, { signal });
  still.addEventListener("contextrestored", restart, { signal });
  live.addEventListener("contextrestored", restart, { signal });

  return {
    /** Plants where the visitor clicked. The keyboard has no point, so it walks along the front rows. */
    plant(event?: { clientX: number; clientY: number }) {
      if (!scene) return;
      const turn = sown++;
      const point = event ? locate(event) : { x: width * (0.12 + (turn * 0.618) % 1 * 0.76), y: height * (0.84 + (turn % 3) * 0.05) };
      if (planted.length >= MAX_PLANTED) planted.shift();
      planted.push({
        across: point.x / width, down: point.y / height, variant: turn % 5, phase: (turn * 2.4) % 6,
        motion: { lean: 0, speed: 0, age: 0 },
      });
      arrange();
      schedule();
    },
    shootStar() {
      if (reduced.matches || starAge < STAR_SECONDS) return;
      starAge = 0;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(building);
      clearTimeout(waiting);
      sound.dispose();
      stopZoom();
      events.abort();
      for (const observer of [approach, viewport, size, theme]) observer.disconnect();
    },
  };
}
