"use client";

import { useState, type ReactNode } from "react";

/** Stands an object on the planet's rim at the given angle, clockwise from the top. */
const On = ({ at, children }: { at: number; children: ReactNode }) => <g transform={`rotate(${at} 200 200) translate(200 82)`}>{children}</g>;

const Pine = () => <><path d="M-2 2v-9h4v9Z" fill="#7a5236" /><path d="M0-52 13-28H6l11 18H-17l11-18h-7Z" fill="#2c6e43" /></>;
const Bush = ({ leaf, bloom }: { leaf: string; bloom: string }) => <>
  <g fill={leaf}><circle cx="-9" cy="-8" r="10" /><circle cx="8" cy="-9" r="11" /><circle cx="0" cy="-18" r="11" /></g>
  <g fill={bloom}>{[[-11, -12], [-3, -21], [7, -15], [2, -6], [12, -6], [-6, -3]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.8" />)}</g>
</>;

/** A small world for the zero in 404. The ground turns under the reindeer; a tap makes it run. */
export function LostPlanet() {
  const [fast, setFast] = useState(false);
  return (
    <button type="button" className="lost-planet" data-fast={fast || undefined} data-ui-sound="activate" aria-pressed={fast}
      aria-label="Make the reindeer run faster" onClick={() => setFast(!fast)}>
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <g className="lost-world">
          <circle cx="200" cy="200" r="120" fill="#86b84a" />
          <circle cx="200" cy="200" r="104" fill="#3f6b66" />
          <g fill="#345a56"><circle cx="186" cy="186" r="46" /><circle cx="226" cy="222" r="30" /><circle cx="166" cy="240" r="14" /></g>
          <On at={38}><Pine /></On>
          <On at={56}><Bush leaf="#2f6a30" bloom="#e0369a" /></On>
          {/* workshop */}
          <On at={98}><path d="M-19 2v-26h38V2Z" fill="#d9c7a3" /><path d="M-24-22 0-42l24 20Z" fill="#b3174f" /><path d="M-6 2v-15H6V2Z" fill="#5a3b27" /><path d="M9-19h6v7H9Z" fill="#ffd86b" /></On>
          <On at={132}><Pine /></On>
          {/* clapperboard, for QuickCut */}
          <On at={164}><path d="M-18 2v-24h36V2Z" fill="#e9dfcb" /><path d="M-18-22v-7h36v7Z" fill="#181818" /><path d="m-18-31 35-9 2 7-35 9Z" fill="#181818" /><path d="m-11-33 6 5m6-8 6 5m6-8 6 5" stroke="#f7f3eb" strokeWidth="3" /><circle cx="-6" cy="-11" r="3" fill="#181818" /><circle cx="6" cy="-11" r="3" fill="#181818" /></On>
          <On at={205}><Bush leaf="#4f9a46" bloom="#cfe39a" /></On>
          {/* mailbox, for KnockMail */}
          <On at={237}><path d="M-2 2v-18h4V2Z" fill="#7a5236" /><path d="M-15-16v-12q0-9 9-9H6q9 0 9 9v12Z" fill="#d84630" /><path d="M-8-27h13v9H-8Z" fill="#f7f3eb" /><path d="m-8-27 6.500 5 6.500-5" fill="none" stroke="#d84630" strokeWidth="1.500" /></On>
          <On at={272}><Pine /></On>
          <On at={296}><Bush leaf="#2f6a30" bloom="#e0369a" /></On>
          <On at={326}><Pine /></On>
        </g>
        <g className="lost-clouds" fill="#e8ecef">
          <g transform="translate(58 92)"><circle r="11" /><circle cx="13" cy="3" r="9" /><circle cx="-12" cy="4" r="8" /></g>
          <g transform="translate(346 298)"><circle r="9" /><circle cx="11" cy="3" r="7" /><circle cx="-10" cy="3" r="7" /></g>
        </g>
        <g transform="translate(166 28) scale(.9)">
          <g className="lost-deer" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <g className="lost-legs" fill="none" strokeWidth="3.200"><path d="M22 42 19 60" /><path d="M29 42 30 60" /><path d="M42 42 40 60" /><path d="M48 41 51 60" /></g>
            <ellipse cx="34" cy="38" rx="18" ry="10" stroke="none" />
            <path d="M16 34q-7-2-6-7" fill="none" strokeWidth="3.500" />
            <path d="M46 34 54 21l7 3-8 18Z" strokeWidth="2" />
            <path d="M52 17q6-4 12 2l6 5q1 3-3 4l-9-1q-7-2-6-10Z" stroke="none" />
            <path d="M57 16q-4-7-1-13m-1 7-6-4m7-1 4-3M61 16q3-7 9-9m-6 4 0-7m3 5 6 1" fill="none" strokeWidth="1.800" />
            <circle cx="61" cy="21" r="1.400" fill="#0a0a0a" stroke="none" />
            <circle cx="70.500" cy="25.500" r="2.600" fill="#ff86ac" stroke="none" />
          </g>
        </g>
      </svg>
    </button>
  );
}
