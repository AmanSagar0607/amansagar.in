"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { delhiField } from "./delhi-field";
import styles from "./footer.module.css";

/** A dotted sunflower field with Delhi on the horizon. It closes the home page and rises behind the footer text. */
export function SunflowerField() {
  const home = usePathname() === "/";
  const still = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!still.current || !live.current) return;
    return delhiField(still.current, live.current);
  }, [home]);

  if (!home) return null;
  return (
    <div className={styles.field} aria-hidden="true">
      <div className={styles.scene} data-sunflower-field>
        <canvas ref={still} />
        <canvas ref={live} />
      </div>
    </div>
  );
}
