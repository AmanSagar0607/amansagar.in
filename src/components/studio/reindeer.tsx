"use client";

import { useEffect, useRef, useState } from "react";

const width = 40;
const greeting = () => (new Date().getMonth() === 0 || (new Date().getMonth() === 11 && new Date().getDate() > 25) ? "happy new year!" : "hello!");

/** A small reindeer standing on the edge above the work. It walks along it after the pointer and jumps when clicked. */
export function Reindeer() {
  const ledge = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const deer = body.current;
    const edge = ledge.current;
    if (!deer || !edge) return;
    // The controls above the edge stay clear: the walk starts after the last one.
    const start = () => {
      const last = edge.previousElementSibling?.lastElementChild;
      return last ? Math.max(0, last.getBoundingClientRect().right - edge.getBoundingClientRect().left + 16) : 0;
    };
    const end = () => Math.max(start(), edge.clientWidth - width - 16);
    let x = end(), target = x, frame = 0, last = 0;
    const place = () => { deer.style.translate = `${x}px 0`; };
    place();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const step = (now: number) => {
      const gap = target - x;
      const move = Math.sign(gap) * Math.min(Math.abs(gap), ((now - last) / 1000) * 70);
      last = now;
      x += move;
      place();
      if (Math.abs(target - x) < 0.5) {
        delete deer.dataset.walking;
        frame = 0;
        return;
      }
      deer.dataset.facing = gap < 0 ? "left" : "right";
      frame = requestAnimationFrame(step);
    };
    const follow = (event: PointerEvent) => {
      const next = Math.max(start(), Math.min(end(), event.clientX - edge.getBoundingClientRect().left - width / 2));
      // Small pointer movements are ignored so it can stand still.
      if (Math.abs(next - x) < 48) return;
      target = next;
      deer.dataset.walking = "";
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    };
    const fit = () => { x = target = Math.max(start(), Math.min(end(), x)); place(); };
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("resize", fit);
    return () => { window.removeEventListener("pointermove", follow); window.removeEventListener("resize", fit); cancelAnimationFrame(frame); };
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
      <svg viewBox="0 0 76 64" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <g className="studio-deer-legs" fill="none" strokeWidth="3.2">
          <path d="M22 42 19 60" /><path d="M29 42 30 60" /><path d="M42 42 40 60" /><path d="M48 41 51 60" />
        </g>
        <ellipse cx="34" cy="38" rx="18" ry="10" stroke="none" />
        <path d="M16 34q-7-2-6-7" fill="none" strokeWidth="3.5" />
        <path d="M46 34 54 21l7 3-8 18Z" strokeWidth="2" />
        <path d="M52 17q6-4 12 2l6 5q1 3-3 4l-9-1q-7-2-6-10Z" stroke="none" />
        <path d="m53 18-6-4 7 0Z" strokeWidth="1.5" />
        <path d="M57 16q-4-7-1-13m-1 7-6-4m7-1 4-3M61 16q3-7 9-9m-6 4 0-7m3 5 6 1" fill="none" strokeWidth="1.8" />
        <circle cx="61" cy="21" r="1.4" fill="var(--background)" stroke="none" />
        <circle className="studio-deer-nose" cx="70.5" cy="25.5" r="2.4" stroke="none" />
      </svg>
    </button>
    </div>
  );
}
