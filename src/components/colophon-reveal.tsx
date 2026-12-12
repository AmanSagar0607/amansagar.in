"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function ColophonReveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reducedMotion === false ? { opacity: [0.65, 1], y: [6, 0] } : undefined}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
