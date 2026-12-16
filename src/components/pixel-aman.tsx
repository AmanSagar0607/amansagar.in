"use client";

import { useState } from "react";
import styles from "./pixel-aman.module.css";

export function PixelAman() {
  const [replay, setReplay] = useState(0);
  return (
    <button
      type="button"
      aria-label="Power up pixel Aman"
      title="Power up Aman"
      onClick={() => setReplay((count) => count + 1)}
      className="group relative grid size-12 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <svg key={replay} className={replay ? styles.power : undefined} aria-hidden="true"
        width="48" height="48" viewBox="0 0 32 32" shapeRendering="crispEdges">
        <path fill="currentColor" opacity=".15" d="M8 30h16v1H8z" />
        <g className={styles.sparks} fill="#9462ff">
          <path d="M4 22H2v-8h2v3h2v-7h2v12zm24 0h2v-9h-2v3h-2V9h-2v13zM12 7V3h2V1h2v6zm7 1V2h2v3h2v3z" />
          <path fill="#fbbf24" d="M2 7h2V5h1v2h2v1H5v2H4V8H2zm24-4h1v2h2v1h-2v2h-1V6h-2V5h2zM3 25h2v2H3zm24 1h2v2h-2z" />
        </g>
        <g className={styles.hero} fill="#251a20">
          <path d="M11 22h10v4h1v2h2v2h-8v-4h-1v4H8v-2h2v-3h1z" />
          <path fill="#8152e8" d="M11 25h4v2h-4zm6 0h4v2h-4z" />
          <path fill="#fff5df" d="M9 28h5v1H9zm9 0h5v1h-5z" />
          <path d="M11 17h10v2h2v6H9v-6h2z" />
          <path fill="#ef681b" d="M11 19h10v5H11z" />
          <path fill="#ffad47" d="M12 20h2v3h-2z" />
          <g className={styles.arms}>
            <path d="M7 19h5v5H7zm13 0h5v5h-5z" />
            <path fill="#f3af73" d="M8 20h3v3H8zm13 0h3v3h-3z" />
          </g>
          <path d="M6 6h2V4h3V3h4V1h3v1h4v2h3v2h1v9h-2v2h-2v2h-3v1h-6v-1h-3v-2H8v-2H6z" />
          <path fill="#563723" d="M8 7h2V5h4V4h5v1h3v1h-7v1h-4v1H8z" />
          <path fill="#f6b77f" d="M9 9h4V8h9v1h1v6h-2v-1H11v1H9zm-2 2h1v3H7zm17 0h1v3h-1z" />
          <path d="M10 10h4v1h-4zm8 0h4v1h-4zm-6 2h2v2h-2zm6 0h2v2h-2z" />
          <path fill="#ffe1ba" d="M15 12h1v2h-1z" />
          <path fill="#fff" d="M13 15h6v1h-1v1h-4v-1h-1z" />
        </g>
      </svg>
    </button>
  );
}
