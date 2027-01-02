"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { meadow } from "./meadow";
import styles from "./footer.module.css";

type Point = { x: number; y: number };


export function SunflowerField() {
  const home = usePathname() === "/";
  const field = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plant = useRef<(point?: Point) => void>(() => {});

  useEffect(() => {
    const button = field.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!button || !surface || !context) return;

    const scene = meadow(surface, context);
    plant.current = scene.plant;
    return () => {
      scene.dispose();
      plant.current = () => {};
    };
  }, [home]);

  if (!home) return null;
  return (
    <button
      ref={field}
      type="button"
      className={styles.field}
      data-sunflower-field
      aria-label="Plant a sunflower"
      onClick={(event) => plant.current(event.detail ? { x: event.clientX, y: event.clientY } : undefined)}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <span className={styles.fieldHint} aria-hidden="true">Plant a sunflower</span>
    </button>
  );
}
