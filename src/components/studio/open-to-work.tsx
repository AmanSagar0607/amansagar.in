import type { CSSProperties } from "react";
import { publicEmail } from "@/lib/public-email";

/** Where each flower stands, how tall it grows, how big its head is and which way it leans. */
const flowers = [[16, 30, 0.72, -4], [42, 46, 1, 3], [70, 34, 0.8, -2], [97, 52, 1.1, 4], [124, 32, 0.74, 5]];
const petals = Array.from({ length: 13 }, (_, i) => i * 360 / 13);

/** Sunflowers grow out of the words on hover, and a bee comes by. */
export function OpenToWork() {
  return (
    <p>
      I’m <a className="open-word" href={`mailto:${publicEmail}?subject=${encodeURIComponent("Working together")}`}>open to work
        <svg className="open-garden" viewBox="0 0 150 76" aria-hidden="true">
          {flowers.map(([x, tall, size, lean], i) => <g key={x} style={{ "--wait": `${i * 70}ms`, transformOrigin: `${x}px 76px` } as CSSProperties} className="open-flower">
            <path className="open-stem" pathLength="1" d={`M${x} 76Q${x - lean} ${76 - tall / 2} ${x + lean} ${76 - tall}`} />
            <path className="open-leaf" d={`M${x - lean / 2} ${76 - tall * 0.42}q${lean > 0 ? 9 : -9}-7 ${lean > 0 ? 12 : -12}-1q${lean > 0 ? -5 : 5} 6 ${lean > 0 ? -12 : 12} 1Z`} />
            <g transform={`translate(${x + lean} ${76 - tall}) scale(${size})`}><g className="open-head">
              {petals.map((turn) => <ellipse key={turn} cy="-7.6" rx="2.3" ry="4.6" transform={`rotate(${turn})`} />)}
              <circle r="4.8" /><circle className="open-seeds" r="2.2" />
            </g></g>
          </g>)}
          <g className="open-bee"><ellipse className="open-wing" cx="-1" cy="-3.4" rx="2" ry="3.2" /><ellipse className="open-wing" cx="2" cy="-3.2" rx="1.8" ry="2.9" /><ellipse cx="0" cy="0" rx="4.4" ry="2.9" /><path d="M-1.6-2.6v5.2M1.3-2.7v5.4" /></g>
        </svg>
        <span className="studio-hand open-hi" aria-hidden="true">say hi</span>
      </a>. Hiring, or know someone who is? Write to me.
    </p>
  );
}
