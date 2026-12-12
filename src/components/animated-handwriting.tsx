"use client";

import { motion, useReducedMotion } from "motion/react";
import { Caveat } from "next/font/google";

const handwriting = Caveat({ subsets: ["latin"], weight: "500" });

export function AnimatedHandwriting({ lines }: { lines: readonly string[] }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={`flex items-end gap-2 text-foreground ${handwriting.className}`}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
    >
      <div className="text-[clamp(1.7rem,6vw,2.5rem)] leading-none">
        {lines.map((line, index) => (
          <motion.span
            key={index}
            className="block motion-reduce:[clip-path:none]!"
            variants={{
              hidden: { clipPath: "inset(0 100% 0 0)" },
              visible: { clipPath: "inset(0 0% 0 0)" },
            }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.45, delay: index * 0.4, ease: "easeOut" }}
          >
            {line}
          </motion.span>
        ))}
      </div>
      <svg viewBox="0 0 42 35" fill="none" aria-hidden="true" className="size-8 shrink-0 text-muted-foreground">
        <motion.path
          d="M30 2C35 18 23 24 8 27M8 27L17 19M8 27L21 30"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="motion-reduce:[stroke-dasharray:none]!"
          variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.3, delay: lines.length * 0.4, ease: "easeOut" }}
        />
      </svg>
    </motion.div>
  );
}
