"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { delhiField } from "./delhi-field";
import styles from "./footer.module.css";

/** A dotted sunflower field with Delhi on the horizon. It closes every public page and rises behind the footer text. */
export function SunflowerField() {
  const shown = !usePathname().startsWith("/admin");
  const still = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const soil = useRef<HTMLButtonElement>(null);
  const moon = useRef<HTMLButtonElement>(null);
  const field = useRef<ReturnType<typeof delhiField>>(undefined);

  useEffect(() => {
    if (!still.current || !live.current || !soil.current || !moon.current) return;
    const running = delhiField(still.current, live.current, soil.current, moon.current);
    field.current = running;
    return () => {
      running.dispose();
      field.current = undefined;
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <div className={styles.field}>
      <div className={styles.scene}>
        <canvas ref={still} aria-hidden="true" />
        <canvas ref={live} aria-hidden="true" />
        <button
          ref={soil}
          type="button"
          className={styles.soil}
          aria-label="Plant a sunflower"
          onClick={(event) => field.current?.plant(event.detail ? event : undefined)}
        >
          <span className={styles.hint} aria-hidden="true">Plant a sunflower</span>
        </button>
        <button ref={moon} type="button" className={styles.moon} aria-label="Send a shooting star" onClick={() => field.current?.shootStar()} />
      </div>
    </div>
  );
}
