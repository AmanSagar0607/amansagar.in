"use client";

import { usePathname } from "next/navigation";

const ticks = Array.from({ length: 100 }, (_, index) => index);
const commits = [70, 150, 215, 330, 425, 505, 640, 720, 830];
const branches = [[150, 215, 330, 425], [505, 640, 640, 720]] as const;

/**
 * Page margins on wide screens, one for each side of the work:
 * a ruler and pen-tool curve for design, a commit graph for product.
 */
export function Garden() {
  if (usePathname().startsWith("/admin")) return null;
  return (
    <div className="studio-garden" aria-hidden="true">
      <svg data-side="left" viewBox="0 0 190 900" preserveAspectRatio="xMinYMin slice">
        <g className="studio-rule">
          {ticks.map((tick) => <path key={tick} d={`M0 ${tick * 10}h${tick % 10 ? 6 : 14}`} />)}
        </g>
        <path className="studio-draw" pathLength="1" d="M70 90C150 180 30 260 80 380S150 560 70 660 60 800 110 860" />
        {[[70, 90], [80, 380], [70, 660]].map(([x, y]) => (
          <g key={y} className="studio-anchor">
            <path d={`M${x - 34} ${y - 26}L${x + 34} ${y + 26}`} />
            <circle cx={x - 34} cy={y - 26} r="3" />
            <circle cx={x + 34} cy={y + 26} r="3" />
            <rect x={x - 4} y={y - 4} width="8" height="8" />
          </g>
        ))}
      </svg>
      <svg data-side="right" viewBox="0 0 190 900" preserveAspectRatio="xMaxYMin slice">
        <path className="studio-draw" pathLength="1" d="M140 0V900" />
        {branches.map(([from, out, back, to]) => (
          <path key={from} className="studio-draw studio-branch" pathLength="1"
            d={`M140 ${from}C140 ${from + 40} 100 ${out - 30} 100 ${out + 10}V${back - 10}C100 ${back + 40} 140 ${to - 40} 140 ${to}`} />
        ))}
        <g className="studio-commit">
          {commits.map((y) => <circle key={y} cx="140" cy={y} r="4.5" />)}
          {[250, 310, 655].map((y) => <circle key={y} data-branch="" cx="100" cy={y} r="4.5" />)}
        </g>
      </svg>
    </div>
  );
}
