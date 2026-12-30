import { cn } from "@/lib/utils";

export function SantaCap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" className={cn("winter-item", className)} stroke="none">
      <path fill="#d42a35" d="M16 35C17 19 26 6 39 6c11 0 17 12 18 29Z" />
      <path fill="#b01e2a" d="M39 6C27 5 14 10 9 24l5 3c3-8 9-12 17-13 5-1 9-4 8-8Z" />
      <path fill="#ee5058" d="M43 11c5 4 8 11 9 20h-4c0-8-1-14-5-20Z" />
      <circle cx="10" cy="27" r="6.5" fill="#fff" />
      <path fill="#dfe6ee" d="M5 31a6.5 6.5 0 0 0 11-1c-3 2-7 2-11 1Z" />
      <rect x="11" y="32" width="51" height="13" rx="6.5" fill="#fff" />
      <path fill="#dfe6ee" d="M12 40c1 3 3 5 6 5h38c3 0 5-2 6-5-3 2-6 2-9 1-4 2-8 2-12 0-4 2-9 2-13 0-5 2-11 2-16-1Z" />
    </svg>
  );
}

/** Pixel-art cap on the 48px grid used by Pixel Aman. */
export function PixelSantaCap() {
  return (
    <g className="winter-item winter-character">
      <path fill="#15141b" d="M7 3h2v-5h3v-3h4v-3h17v3h3v3h2v5h3v7H7zM2-1h7v7H2z" />
      <path fill="#d42a35" d="M10 3v-4h3v-3h4v-3h15v3h3v3h2v4z" />
      <path fill="#ee5058" d="M26-6h5v3h3v3h2v2h-4v-3h-3v-3h-3z" />
      <path fill="#b01e2a" d="M10-1h3v-3h4v2h-3v3h-4z" />
      <path fill="#fff" d="M8 4h32v5H8zM3 0h5v5H3z" />
      <path fill="#cfd8e3" d="M8 8h32v1H8zM3 4h5v1H3z" />
    </g>
  );
}

const bulbs = [
  { x: 20, y: 11, color: "#ff5a5f" },
  { x: 60, y: 17, color: "#ffc94d" },
  { x: 100, y: 17, color: "#4fd18b" },
  { x: 140, y: 11, color: "#5aa9ff" },
];

export function FairyLights({ strands = 24 }: { strands?: number }) {
  return (
    <div aria-hidden="true" className="winter-item winter-lights">
      {Array.from({ length: strands }, (_, strand) => (
        <svg key={strand} width="160" height="34" viewBox="0 0 160 34">
          <path d="M0 1Q80 31 160 1" fill="none" stroke="#5d7565" strokeWidth="1.5" />
          {bulbs.map(({ x, y, color }) => (
            <g key={x} className="winter-bulb">
              <circle cx={x} cy={y + 6} r="8" fill={color} opacity=".2" />
              <path fill={color} d={`M${x - 2.5} ${y + 1}h5c3 5 1 10-2.5 12-3.5-2-5.5-7-2.5-12Z`} />
              <path fill="#46584c" d={`M${x - 2.5} ${y - 2}h5v4h-5z`} />
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}

export function MenuSnow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 13" preserveAspectRatio="none" className="winter-item winter-menu">
      <path fill="#fff" d="M0 8C5 3 14 4 22 3c12-3 20 0 31-1 14-3 25 0 38-1 16-2 27 1 41 0 13-1 24 2 37 0 14-1 23 1 34 1 15-1 29 1 37 6-4 3-9 1-13 2-5 4-11 2-16-1-9-1-14 4-22 3-7 0-9-4-17-3-9 0-12 3-20 2-9 0-13-3-22-2-8 1-12 4-20 3-9 0-12-4-21-3-7 0-12 3-19 2-8 0-13-3-21-2-8 2-13 4-20 2-9-1-20 2-29-3Z" />
    </svg>
  );
}
