"use client";

import { LiquiGlass } from "@liqui-design/glass";
import { useId } from "react";

/** Layered app objects: tinted backing, optical glass, then a raised symbol. */
export function ProfileDetailIcon({ kind }: { kind: "focus" | "current" | "location" | "availability" | "stack" }) {
  const id = useId().replace(/:/g, "");
  return <span className="profile-app-icon" data-kind={kind} aria-hidden="true">
    <span className="profile-app-backing" />
    <LiquiGlass material="auto" finish="prism" radius={19} bezel={8} refraction={18}
      frost={0.1} blur={1} brightness={1} edgeShade={0.12} hairline={0.3}
      className="profile-app-lens" contentClassName="profile-app-content">
      <svg className="profile-app-glyph" viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={id} x1="12" y1="4" x2="36" y2="46" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" /><stop offset=".5" stopColor="white" stopOpacity=".82" /><stop offset="1" stopColor="white" stopOpacity=".48" />
          </linearGradient>
          <filter id={id + "shadow"} x="-40%" y="-30%" width="180%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="1.4" floodOpacity=".22" /></filter>
        </defs>
        <g stroke={"url(#" + id + ")"} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" filter={"url(#" + id + "shadow)"}>
          {kind === "focus" ? <>
            <path d="M15 20a9 9 0 1 1 18 0c0 6-5 7-5 13h-8c0-6-5-7-5-13Z" fill="white" fillOpacity=".16" />
            <path d="M21 38h6m-3-5V23m-4-3 4 3 4-3M24 3v3M8 20H5m38 0h-3M10 7l3 3m25-3-3 3" />
          </> : kind === "location" ? <>
            <path d="M24 43s14-13 14-25a14 14 0 1 0-28 0c0 12 14 25 14 25Z" fill="white" fillOpacity=".2" />
            <circle cx="24" cy="18" r="5" fill="white" fillOpacity=".65" />
          </> : kind === "current" ? <>
            <rect x="5" y="14" width="38" height="27" rx="7" fill="white" fillOpacity=".17" />
            <path d="M17 14V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5M6 24q18 10 36 0M24 25v6" />
          </> : kind === "stack" ? <>
            <path d="m6 15 18-9 18 9-18 9Z" fill="white" fillOpacity=".38" />
            <path d="m6 24 18 9 18-9M6 33l18 9 18-9" />
          </> : <>
            <circle cx="24" cy="24" r="18" fill="white" fillOpacity=".16" />
            <path d="m15 24 6 6 13-14" strokeWidth="4" />
          </>}
        </g>
      </svg>
    </LiquiGlass>
  </span>;
}
