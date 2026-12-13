"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import { Caveat } from "next/font/google";

const handwriting = Caveat({ subsets: ["latin"], weight: "500" });

export function AnimatedHandwriting({ lines, paused = false }: { lines: readonly string[]; paused?: boolean }) {
  const drawing = useRef<HTMLDivElement>(null);
  const visible = useInView(drawing, { once: true, amount: 0.6 });
  const animationPlayState = visible && !paused ? "running" : "paused";

  return (
    <div
      ref={drawing}
      className={`flex items-end gap-2 text-foreground ${handwriting.className}`}
    >
      <style>{`
        @keyframes handwriting-reveal { to { clip-path: inset(0 0% 0 0) } }
        @keyframes handwriting-arrow { to { stroke-dashoffset: 0 } }
      `}</style>
      <div className="text-[clamp(1.7rem,6vw,2.5rem)] leading-none">
        {lines.map((line, index) => (
          <span
            key={index}
            className="block motion-safe:[clip-path:inset(0_100%_0_0)] motion-safe:animate-[handwriting-reveal_450ms_ease-out_forwards]"
            style={{ animationDelay: `${index * 400}ms`, animationPlayState }}
          >
            {line}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 42 35" fill="none" aria-hidden="true" className="size-8 shrink-0 text-muted-foreground">
        <path
          d="M30 2C35 18 23 24 8 27M8 27L17 19M8 27L21 30"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="motion-safe:[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-[handwriting-arrow_300ms_ease-out_forwards]"
          style={{ animationDelay: `${lines.length * 400}ms`, animationPlayState }}
        />
      </svg>
    </div>
  );
}
