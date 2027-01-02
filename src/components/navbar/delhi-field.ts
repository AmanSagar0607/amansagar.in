import { gardenDensity, watchGardenZoom } from "../studio/garden-art";
import { buildScene, type Scene } from "./delhi-scene";
import { crossingInterval, crossingSeconds, metroSound } from "./metro-sound";

const FRAME_MS = 32;
const SLICE_MS = 7;
const FADE_SECONDS = 1.2;

/** The still canvas holds the painted field and is only touched when it changes. The live one holds what moves. */
export function delhiField(still: HTMLCanvasElement, live: HTMLCanvasElement) {
  const ground = still.getContext("2d")!;
  const moving = live.getContext("2d")!;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sound = metroSound();
  const isDark = () => root.classList.contains("dark");

  let scene: Scene | undefined;
  let leaving: Scene | undefined;
  let fade = 1;
  let building = 0;
  let frame = 0;
  let waiting = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let width = 0;
  let height = 0;
  let built = "";

  function paintStill() {
    ground.setTransform(1, 0, 0, 1, 0, 0);
    ground.clearRect(0, 0, still.width, still.height);
    if (leaving) {
      ground.globalAlpha = 1 - fade;
      ground.drawImage(leaving.still, 0, 0, still.width, still.height);
    }
    if (scene) {
      ground.globalAlpha = fade;
      ground.drawImage(scene.still, 0, 0, still.width, still.height);
    }
    ground.globalAlpha = 1;
  }

  function paintLive(from: Scene, alpha: number) {
    const unit = live.width / width;
    const { train } = from;
    moving.setTransform(unit, 0, 0, unit, 0, 0);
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
    const wind = reduced.matches ? 0 : from.dark ? 0.018 : 0.035;
    for (const { plant, x, y, phase } of from.flowers) {
      const lean = wind * (Math.sin(time * 1.1 - x / 190 + phase * 0.25) + 0.35 * Math.sin(time * 2.3 + phase));
      moving.setTransform(unit, 0, -lean * unit, unit, x * unit, y * unit);
      moving.drawImage(plant.canvas, -plant.width / 2, -plant.height, plant.width, plant.height);
    }
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || !scene) return;
    if (!reduced.matches && now - last < FRAME_MS) return schedule();
    const elapsed = last ? (now - last) / 1000 : 0;
    last = now;
    if (!reduced.matches) time += elapsed;
    if (fade < 1) {
      fade = reduced.matches ? 1 : Math.min(1, fade + Math.min(0.05, elapsed) / FADE_SECONDS);
      if (fade === 1) leaving = undefined;
      paintStill();
    }
    moving.setTransform(1, 0, 0, 1, 0, 0);
    moving.clearRect(0, 0, live.width, live.height);
    if (leaving) paintLive(leaving, 1 - fade);
    paintLive(scene, fade);
    if (reduced.matches) sound.pause();
    else {
      sound.update(time);
      schedule();
    }
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function build() {
    const box = still.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const density = gardenDensity(box.width, box.height);
    const dark = isDark();
    const size = `${box.width}x${box.height}@${density}`;
    const key = `${size} ${dark}`;
    if (key === built) return;
    const sameSize = built.startsWith(`${size} `);
    built = key;
    cancelAnimationFrame(building);
    const steps = buildScene(box.width, box.height, density, dark);
    function advance() {
      const until = performance.now() + SLICE_MS;
      let step = steps.next();
      while (!step.done && performance.now() < until) step = steps.next();
      if (!step.done) {
        building = requestAnimationFrame(advance);
        return;
      }
      // Blend a new theme or the first view. A resized scene no longer lines up, so replace it.
      leaving = sameSize ? scene : undefined;
      fade = sameSize || !scene ? 0 : 1;
      scene = step.value;
      width = box.width;
      height = box.height;
      for (const canvas of [still, live]) {
        canvas.width = Math.round(width * density);
        canvas.height = Math.round(height * density);
      }
      paintStill();
      schedule();
    }
    building = requestAnimationFrame(advance);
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
  const theme = new MutationObserver(() => { if (wanted) build(); });
  const stopZoom = watchGardenZoom(resized);
  approach.observe(still);
  viewport.observe(still);
  size.observe(still);
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", restart);
  reduced.addEventListener("change", restart);
  still.addEventListener("contextrestored", restart);
  live.addEventListener("contextrestored", restart);

  return () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(building);
    clearTimeout(waiting);
    sound.dispose();
    stopZoom();
    for (const observer of [approach, viewport, size, theme]) observer.disconnect();
    document.removeEventListener("visibilitychange", restart);
    reduced.removeEventListener("change", restart);
    still.removeEventListener("contextrestored", restart);
    live.removeEventListener("contextrestored", restart);
  };
}
