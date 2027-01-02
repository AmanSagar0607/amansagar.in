"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

export type Week = { date: string; count: number };
type Move = "left" | "right" | "jump";

const STEP = 60;
const HEIGHT = 340;
const FLOOR = 70;
const BODY = 24;
const PIXEL = 3;
// h hair, s skin, k hoodie, t trousers. Two leg positions make the walk.
const torso = ["..hhhh..", ".hhhhhh.", ".hssssh.", ".hsesse.", "..ssss..", ".kkkkkk.", "kkkkkkkk", "s.kkkk.s"];
const legs = [["..tttt..", "..t..t..", "..t..t.."], ["..tttt..", ".tt..tt.", ".t....t."]];
const keys: Record<string, Move> = { arrowleft: "left", a: "left", arrowright: "right", d: "right", arrowup: "jump", w: "jump", " ": "jump" };
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

/** Run and jump along weekly contribution totals. The loop only runs while something moves. */
export function GardenWalk({ weeks }: { weeks: Week[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const press = useRef<(move: Move, down: boolean) => void>(() => {});
  const [at, setAt] = useState(0);
  const [found, setFound] = useState(0);
  const flowers = weeks.filter(({ count }) => count > 0).length;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;
    const most = Math.max(1, ...weeks.map(({ count }) => count));
    const tops = weeks.map(({ count }) => HEIGHT - FLOOR - Math.sqrt(count / most) * 110);
    const picked = new Set<number>();
    const held: Record<Move, boolean> = { left: false, right: false, jump: false };
    const player = { x: STEP / 2, y: tops[0], speedY: 0, face: 1, grounded: true };
    let frame = 0;
    let last = 0;
    let week = 0;
    let width = 0;
    const column = (x: number) => Math.min(weeks.length - 1, Math.max(0, Math.floor(x / STEP)));
    const ground = (x: number) => Math.min(tops[column(x - BODY / 2 + 2)], tops[column(x + BODY / 2 - 2)]);

    function paint() {
      const style = getComputedStyle(canvas);
      const [ink, muted, line, accent] = ["--foreground", "--muted-foreground", "--border", "--studio-accent"].map((name) => style.getPropertyValue(name));
      const night = document.documentElement.classList.contains("dark");
      const density = Math.min(devicePixelRatio || 1, 2);
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, width, HEIGHT);
      const camera = Math.max(0, Math.min(weeks.length * STEP - width, player.x - width / 2));
      context.translate(-camera, 0);
      context.font = "12px system-ui, sans-serif";
      for (let i = column(camera); i <= column(camera + width); i++) {
        const x = i * STEP;
        context.fillStyle = night ? "#23331f" : "#cfe0c3";
        context.fillRect(x, tops[i], STEP + 0.5, HEIGHT - tops[i]);
        context.fillStyle = night ? "#5c8a4a" : "#4c7d3a";
        context.fillRect(x, tops[i], STEP + 0.5, 4);
        const month = weeks[i].date.slice(0, 7);
        if (month !== weeks[i - 1]?.date.slice(0, 7)) {
          context.fillStyle = night ? "#b9cbb0" : "#33502a";
          context.fillText(new Date(weeks[i].date).toLocaleString("en", { month: "short", timeZone: "UTC" }), x + 6, HEIGHT - 12);
        }
        if (!weeks[i].count || picked.has(i)) continue;
        context.strokeStyle = night ? "#5c8a4a" : "#4c7d3a";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(x + STEP / 2, tops[i]);
        context.lineTo(x + STEP / 2, tops[i] - 16);
        context.stroke();
        context.fillStyle = accent;
        for (let petal = 0; petal < 5; petal++) {
          context.beginPath();
          context.arc(x + STEP / 2 + Math.cos(petal * 1.257) * 5, tops[i] - 21 + Math.sin(petal * 1.257) * 5, 4, 0, 7);
          context.fill();
        }
        context.fillStyle = "#ffd84a";
        context.beginPath();
        context.arc(x + STEP / 2, tops[i] - 21, 3, 0, 7);
        context.fill();
      }
      const walking = player.grounded && (held.left || held.right);
      const rows = [...torso, ...legs[walking ? Math.floor(player.x / 14) % 2 : 0]];
      const colors: Record<string, string> = { h: night ? "#5b4636" : "#2a1d14", s: "#c98f63", e: "#1a1210", k: ink, t: muted };
      rows.forEach((row, y) => [...row].forEach((cell, x) => {
        if (cell === ".") return;
        context.fillStyle = colors[cell] || line;
        const across = player.face > 0 ? x : 7 - x;
        context.fillRect(Math.round(player.x - 12) + across * PIXEL, Math.round(player.y - rows.length * PIXEL) + y * PIXEL, PIXEL, PIXEL);
      }));
    }

    function tick(now: number) {
      const elapsed = Math.min(0.032, (now - last) / 1000);
      last = now;
      const direction = Number(held.right) - Number(held.left);
      if (direction) player.face = direction;
      const next = Math.min(weeks.length * STEP - BODY / 2, Math.max(BODY / 2, player.x + direction * 210 * elapsed));
      // Small steps are walked up; taller ones need a jump.
      if (ground(next) >= player.y - 12) player.x = next;
      if (held.jump && player.grounded) { player.speedY = -620; player.grounded = false; }
      player.speedY += 1500 * elapsed;
      player.y += player.speedY * elapsed;
      const floor = ground(player.x);
      player.grounded = player.y >= floor;
      if (player.grounded) { player.y = floor; player.speedY = 0; }
      const here = column(player.x);
      if (weeks[here].count && !picked.has(here) && Math.abs(player.x - (here + 0.5) * STEP) < 20 && tops[here] - player.y < 30) {
        picked.add(here);
        setFound(picked.size);
      }
      if (here !== week) { week = here; setAt(here); }
      paint();
      frame = held.left || held.right || held.jump || !player.grounded ? requestAnimationFrame(tick) : 0;
    }
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    press.current = (move, down) => { held[move] = down; wake(); };
    const release = () => { held.left = held.right = held.jump = false; };

    const key = (event: KeyboardEvent) => {
      const move = keys[event.key.toLowerCase()];
      if (!move || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) press.current(move, event.type === "keydown");
    };
    const size = new ResizeObserver(() => {
      width = canvas.clientWidth;
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = HEIGHT * density;
      paint();
    });
    size.observe(canvas);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    canvas.addEventListener("keydown", key);
    canvas.addEventListener("keyup", key);
    canvas.addEventListener("blur", release);
    canvas.focus({ preventScroll: true });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
      canvas.removeEventListener("keydown", key);
      canvas.removeEventListener("keyup", key);
      canvas.removeEventListener("blur", release);
    };
  }, [weeks]);

  const control = (move: Move, label: string, text: string) => (
    <button type="button" aria-label={label}
      onPointerDown={(event: PointerEvent<HTMLButtonElement>) => { event.currentTarget.setPointerCapture(event.pointerId); press.current(move, true); }}
      onPointerUp={() => press.current(move, false)} onPointerCancel={() => press.current(move, false)}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); press.current(move, true); } }}
      onKeyUp={() => press.current(move, false)} onBlur={() => press.current(move, false)}>{text}</button>
  );
  return (
    <>
      <canvas ref={canvasRef} tabIndex={0} role="application" aria-label="Garden walk. Use the arrow keys to walk and Space to jump." />
      <div className="studio-game-bar">
        <p>Week of {day.format(new Date(weeks[at].date))}: {weeks[at].count} {weeks[at].count === 1 ? "contribution" : "contributions"}. <span role="status">{found === flowers ? `All ${flowers} flowers picked.` : `${found} of ${flowers} flowers.`}</span></p>
        <div>{control("left", "Walk left", "←")}{control("right", "Walk right", "→")}{control("jump", "Jump", "Jump")}</div>
      </div>
    </>
  );
}
