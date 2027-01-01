"use client";

import { useEffect, useRef, useState } from "react";

const width = 52;
const greeting = () => (new Date().getMonth() === 0 || (new Date().getMonth() === 11 && new Date().getDate() > 25) ? "happy new year!" : "hello!");

/** A small reindeer standing on the edge above the work. It walks along it after the pointer, grazes when left alone and jumps when clicked. */
export function Reindeer() {
  const ledge = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const deer = body.current;
    const edge = ledge.current;
    if (!deer || !edge) return;
    const part = (name: string) => deer.querySelector(`[data-part="${name}"]`);
    const turn = part("turn"), bob = part("bob"), head = part("head"), tail = part("tail");
    // Each leg swings from the hip and folds at the knee. The offsets give a four-beat walk.
    const legs = (["nearHind", "nearFore", "farHind", "farFore"] as const).flatMap((name, index) => {
      const hip = deer.querySelector<SVGGElement>(`[data-leg="${name}"]`);
      const knee = hip?.querySelector("g");
      return hip && knee ? [{ hip, knee, offset: index * 0.25, x: Number(hip.dataset.x), kneeX: Number(hip.dataset.knee), hind: name.endsWith("Hind") }] : [];
    });
    // The controls above the edge stay clear: the walk starts after the last one.
    const start = () => {
      // A section heading keeps its buttons above the walk, so the whole edge is free.
      const above = edge.previousElementSibling;
      const last = above?.matches(".work-list-head") ? null : above?.lastElementChild;
      return last ? Math.max(0, last.getBoundingClientRect().right - edge.getBoundingClientRect().left + 16) : 0;
    };
    const end = () => Math.max(start(), edge.clientWidth - width - 16);
    let x = end(), target = x, frame = 0, last = 0;
    let facing = -1, heading = -1, phase = 0, stride = 0, neck = 0, grazing = false;
    let timer: ReturnType<typeof setTimeout>;
    const place = () => { deer.style.translate = `${x}px 0`; };
    place();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const approach = (value: number, goal: number, amount: number) =>
      value + Math.sign(goal - value) * Math.min(Math.abs(goal - value), amount);

    const step = (now: number) => {
      const seconds = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      facing = approach(facing, heading, seconds * 7);
      const gap = target - x;
      // It turns round before setting off.
      const move = facing === heading ? Math.sign(gap) * Math.min(Math.abs(gap), seconds * 80) : 0;
      x += move;
      phase += Math.abs(move) / 26;
      const walking = Math.abs(target - x) >= 0.5;
      stride = approach(stride, walking ? 1 : 0, seconds * 5);
      const goal = !walking && grazing ? 1 : 0;
      neck = approach(neck, goal, seconds * 1.4);
      place();

      // Never fully edge-on, so it stays visible half way through a turn.
      const squash = (facing < 0 ? -1 : 1) * Math.max(0.15, Math.abs(facing));
      turn?.setAttribute("transform", `translate(50 0) scale(${squash} 1) translate(-50 0)`);
      bob?.setAttribute("transform", `translate(0 ${-Math.abs(Math.sin(phase * Math.PI * 2)) * 2.2 * stride})`);
      for (const leg of legs) {
        const angle = (phase + leg.offset) * Math.PI * 2;
        const lift = Math.max(0, Math.cos(angle)) * stride;
        leg.hip.setAttribute("transform", `rotate(${-20 * Math.sin(angle) * stride} ${leg.x} 50)`);
        leg.knee.setAttribute("transform", `rotate(${(leg.hind ? -26 : 44) * lift} ${leg.kneeX} 63)`);
      }
      const eased = neck * neck * (3 - 2 * neck);
      head?.setAttribute("transform", `rotate(${eased * 72 + Math.sin(phase * Math.PI * 4) * 3 * stride} 65 40)`);
      tail?.setAttribute("transform", `rotate(${Math.sin(phase * Math.PI * 4) * 12 * stride} 24 37)`);

      if (walking) deer.dataset.walking = ""; else delete deer.dataset.walking;
      // The loop rests once the pose has settled.
      frame = walking || stride > 0 || neck !== goal || facing !== heading ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
    // Left alone it grazes, and now and then looks up again.
    const rest = (delay: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        grazing = !grazing;
        wake();
        rest(grazing ? 3500 : 2500);
      }, delay);
    };
    const follow = (event: PointerEvent) => {
      const next = Math.max(start(), Math.min(end(), event.clientX - edge.getBoundingClientRect().left - width / 2));
      // Small pointer movements are ignored so it can stand still.
      if (Math.abs(next - x) < 48) return;
      target = next;
      heading = next < x ? -1 : 1;
      deer.dataset.facing = heading < 0 ? "left" : "right";
      grazing = false;
      rest(2500);
      wake();
    };
    const lookUp = () => { grazing = false; rest(3000); wake(); };
    const fit = () => { x = target = Math.max(start(), Math.min(end(), x)); place(); };
    rest(2500);
    deer.addEventListener("click", lookUp);
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      deer.removeEventListener("click", lookUp);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("resize", fit);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 1600);
    return () => clearTimeout(timer);
  }, [said]);

  return (
    <div ref={ledge} className="studio-ledge">
    <button ref={body} type="button" className="studio-deer" data-facing="left" data-jumping={said ? "" : undefined} data-ui-sound="activate"
      aria-label="Say hello to the reindeer" onClick={() => setSaid(greeting())}>
      {said && <span role="status" className="studio-deer-says">{said}</span>}
      <svg viewBox="0 0 100 82" aria-hidden="true">
        <g data-part="turn" transform="translate(50 0) scale(-1 1) translate(-50 0)">
          <g data-part="bob">
            <g data-leg="farHind" data-x="31" data-knee="30">
              <path d="M26 48Q25 58 27.8 63.5h4.6Q36 56 36 48Z" fill="#5f4330" />
              <g><circle cx="30" cy="63" r="2.4" fill="#5f4330" /><path d="M27.6 62 26 76h3.6L32.4 62Z" fill="#3d2b20" /><path d="M25.6 76h4.6l1.2 4h-6.6Z" fill="#231a14" /></g>
            </g>
            <g data-leg="farFore" data-x="62" data-knee="62.2">
              <path d="M58 48Q59 58 59.8 63.5h4.8Q66 56 67 48Z" fill="#5f4330" />
              <g><circle cx="62.2" cy="63" r="2.4" fill="#5f4330" /><path d="M59.8 62 60.5 76h3.6L64.6 62Z" fill="#3d2b20" /><path d="M60 76h4.6l1.4 4h-6.4Z" fill="#231a14" /></g>
            </g>
            <g data-part="tail"><path d="M24 34q-7-1-8 6 4 3 10 0Z" fill="#e9dfd0" /></g>
            <path d="M22 40C22 32 31 29 40 31C48 32 54 29 62 30C71 32 74 40 70 48C66 55 58 54 48 54C38 55 27 55 24 50C22 47 22 44 22 40Z" fill="#7a573d" />
            <path d="M26 34q-6 6-2 15 6-4 6-12Z" fill="#d9cbb5" />
            <path d="M30 51q18 5 36-2-6 8-20 7-11 0-16-5Z" fill="#b59a7c" />
            <g data-leg="nearHind" data-x="36" data-knee="35">
              <path d="M31 48Q30 58 32.8 63.5h4.6Q41 56 41 48Z" fill="#7a573d" />
              <g><circle cx="35" cy="63" r="2.4" fill="#7a573d" /><path d="M32.6 62 31 76h3.6L37.4 62Z" fill="#4d3626" /><path d="M30.6 76h4.6l1.2 4h-6.6Z" fill="#231a14" /></g>
            </g>
            <g data-leg="nearFore" data-x="66" data-knee="66.2">
              <path d="M62 48Q63 58 63.8 63.5h4.8Q70 56 71 48Z" fill="#7a573d" />
              <g><circle cx="66.2" cy="63" r="2.4" fill="#7a573d" /><path d="M63.8 62 64.5 76h3.6L68.6 62Z" fill="#4d3626" /><path d="M64 76h4.6l1.4 4h-6.4Z" fill="#231a14" /></g>
            </g>
            <g data-part="head">
              <g fill="none" stroke="#a98a64" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M76 19C70 12 68 6 73 1m-3.4 8-6-3m4.6-.6-1-5M76 17l5-4 6 1" /></g>
              <path d="M59 32C66 30 70 22 75 17L86 22C82 30 81 38 77 46C73 52 65 48 62 42Z" fill="#8a6649" />
              <path d="M82 27C82 34 80 42 76 49L74 45 72 51 70 45 67 48C67 40 74 32 82 27Z" fill="#e9dfd0" />
              <path d="M74 19q-7-2-9-7 7-1 11 4Z" fill="#6a4a34" />
              <path d="M73 20C74 14 82 13 87 18L96 26C98 29 96 32 92 31L83 29C77 28 73 25 73 20Z" fill="#8a6649" />
              <path d="M89 21 96 26C98 29 96 32 92 31L87 30Q86 25 89 21Z" fill="#cdbda6" />
              <path d="M95 25.5q3 2 1.6 4.6-3 .6-4-2.4Z" fill="#231a14" />
              <circle cx="83" cy="21" r="1.7" fill="#1c140f" /><circle cx="83.6" cy="20.4" r=".55" fill="#fff" />
              <g fill="none" stroke="#c6a87e" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M79 16C74 9 74 3 80 0m-4.4 8-7-2.6m6.2-1.4-1.6-4.4M81 16l6-5 8 0m-4.6 0 2.6-4" /></g>
            </g>
          </g>
        </g>
      </svg>
    </button>
    </div>
  );
}
