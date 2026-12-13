"use client";

import { useRef } from "react";
import { useInView } from "motion/react";

// Centerline pen strokes, drawn in reading order: A-m-a-n, S-a-g-a-r.
const strokes = [
  { d: "M12 78C23 72 42 25 53 18C57 15 57 24 55 34L47 73C46 80 50 82 57 75", duration: 0.65 },
  { d: "M25 58C36 54 48 52 65 51", duration: 0.22 },
  { d: "M58 74L67 48L61 71C70 48 80 43 78 55L73 72C85 47 95 45 91 58L87 71C85 78 92 78 99 70", duration: 0.65 },
  { d: "M119 53C112 43 99 52 98 66C97 80 109 76 116 58L120 49L114 69C112 78 119 77 125 70", duration: 0.5 },
  { d: "M125 70L132 49L126 71C139 46 150 45 146 59L142 71C140 78 148 76 159 67", duration: 0.5 },
  { d: "M207 28C211 9 181 15 174 33C167 49 199 44 197 61C195 79 169 83 166 69C165 62 173 56 180 54", duration: 0.75 },
  { d: "M227 53C219 43 207 52 206 66C205 80 217 76 224 58L228 49L222 69C220 78 227 77 233 70", duration: 0.5 },
  { d: "M255 52C247 43 235 52 234 65C233 77 244 75 252 58L256 49L243 89C237 109 224 102 233 91C241 82 253 78 264 69", duration: 0.7 },
  { d: "M285 53C277 43 265 52 264 66C263 80 275 76 282 58L286 49L280 69C278 78 285 77 291 70", duration: 0.5 },
  { d: "M291 70L299 49L294 65C300 48 307 44 311 49C314 54 308 60 304 56C314 67 321 65 332 57", duration: 0.5 },
  { d: "M178 89C220 84 279 83 346 75", duration: 0.55 },
];

export function AmanSignature({ paused = false }: { paused?: boolean } = {}) {
  const drawing = useRef<SVGSVGElement>(null);
  const visible = useInView(drawing, { once: true, amount: 0.6 });
  let delay = 0;

  return (
    <svg
      ref={drawing}
      viewBox="0 0 360 112"
      role="img"
      aria-label="Aman Sagar handwritten signature"
      className="aman-signature"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <style>{`@keyframes aman-signature-draw { to { stroke-dashoffset: 0 } }`}</style>
      {strokes.map(({ d, duration }) => {
        const strokeDelay = delay;
        delay += duration;
        return (
          <path
            key={d}
            d={d}
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:1] motion-safe:[animation-name:aman-signature-draw] motion-reduce:[stroke-dashoffset:0]"
            style={{
              animationDuration: `${duration}s`,
              animationDelay: `${strokeDelay}s`,
              animationTimingFunction: "ease-in-out",
              animationFillMode: "forwards",
              animationPlayState: visible && !paused ? "running" : "paused",
            }}
          />
        );
      })}
    </svg>
  );
}
