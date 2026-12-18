"use client";

import { useId } from "react";

/** Layered app objects: tinted backing, optical glass, then a raised symbol. */
export function ProfileDetailIcon({ kind }: { kind: "focus" | "current" | "location" | "availability" | "stack" }) {
  const id = useId().replace(/:/g, "");
  const smoke = "url(#" + id + "smoke)";
  const silver = "url(#" + id + "silver)";
  return <svg className="profile-app-icon" data-kind={kind} viewBox="0 0 80 80" width="72" height="72" fill="none" aria-hidden="true">
    <defs>
      <clipPath id={id + "map-clip"}><rect x="8" y="8" width="64" height="64" rx="19" /></clipPath>
      <linearGradient id={id + "map-green"} x1="14" y1="8" x2="66" y2="72" gradientUnits="userSpaceOnUse"><stop stopColor="#72ed9b" /><stop offset="1" stopColor="#12b879" /></linearGradient>
      <linearGradient id={id + "map-blue"} x1="26" y1="22" x2="59" y2="64" gradientUnits="userSpaceOnUse"><stop stopColor="#59d9ff" /><stop offset=".5" stopColor="#148dff" /><stop offset="1" stopColor="#3866ea" /></linearGradient>
      <linearGradient id={id + "map-glass"} x1="16" y1="14" x2="65" y2="72" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity=".95" /><stop offset=".45" stopColor="white" stopOpacity=".25" /><stop offset="1" stopColor="#c7edff" stopOpacity=".8" /></linearGradient>
      <linearGradient id={id + "pink"} x1="10" y1="8" x2="65" y2="70" gradientUnits="userSpaceOnUse"><stop stopColor="#ffb4e5" /><stop offset="1" stopColor="#9965ef" /></linearGradient>
      <linearGradient id={id + "silver"} x1="12" y1="7" x2="68" y2="75" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--object-rim-hi)" /><stop offset=".3" stopColor="var(--object-silver)" /><stop offset=".64" stopColor="var(--object-rim-lo)" /><stop offset="1" stopColor="var(--object-rim-hi)" />
      </linearGradient>
      <linearGradient id={id + "smoke"} x1="18" y1="9" x2="62" y2="72" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--object-fill-hi)" stopOpacity=".85" /><stop offset="1" stopColor="var(--object-fill-lo)" stopOpacity=".55" />
      </linearGradient>
      <linearGradient id={id + "glint"} x1="18" y1="10" x2="55" y2="55" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity=".6" /><stop offset="1" stopColor="white" stopOpacity="0" /></linearGradient>
      <filter id={id + "shadow"} x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2" floodOpacity=".16" /></filter>
    </defs>
    <g filter={"url(#" + id + "shadow)"}>
      {kind === "focus" ? <>
        <circle cx="40" cy="40" r="30" fill={silver} />
        <circle cx="40" cy="40" r="27" fill={smoke} stroke="var(--object-rim-hi)" strokeOpacity=".65" />
        <circle cx="40" cy="40" r="21" stroke={silver} strokeWidth="1.5" />
        <circle cx="40" cy="40" r="13" fill="var(--object-fill-lo)" fillOpacity=".35" stroke={silver} />
        <circle cx="40" cy="40" r="5" fill={silver} fillOpacity=".8" />
        <path d="M18 34a23 23 0 0 1 17-17" stroke="white" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
      </> : kind === "current" ? <>
        <rect x="8" y="15" width="64" height="50" rx="12" fill={smoke} stroke={silver} strokeWidth="1.5" />
        <path d="M9 28h62" stroke={silver} strokeOpacity=".5" />
        <circle cx="17" cy="22" r="1.5" fill={silver} /><circle cx="23" cy="22" r="1.5" fill={silver} /><circle cx="29" cy="22" r="1.5" fill={silver} />
        <path d="m22 38 9 7-9 7m15 0h13" stroke="var(--object-symbol)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 19h49" stroke="white" strokeOpacity=".35" strokeLinecap="round" />
      </> : kind === "location" ? <>
        <ellipse cx="40" cy="68" rx="16" ry="4" fill="var(--object-symbol)" opacity=".1" />
        <path d="M40 9c-14 0-25 10.5-25 24 0 18 25 36 25 36s25-18 25-36C65 19.5 54 9 40 9Z" fill={smoke} stroke={silver} strokeWidth="1.5" />
        <path d="M40 14c-11 0-20 8.5-20 19 0 14 20 30 20 30s20-16 20-30c0-10.5-9-19-20-19Z" fill={"url(#" + id + "map-blue)"} fillOpacity=".8" stroke="#b2eaff" strokeOpacity=".7" />
        <circle cx="40" cy="33" r="9" fill={"url(#" + id + "map-glass)"} stroke="white" strokeOpacity=".8" strokeWidth="1.5" />
        <path d="M23 29c1-8 8-14 16-14" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity=".8" />
      </> : kind === "stack" ? <>
        <path d="m10 51 30-13 30 13-30 17Z" fill={smoke} stroke={silver} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m10 39 30-13 30 13-30 17Z" fill={smoke} stroke={silver} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m10 27 30-13 30 13-30 17Z" fill={smoke} stroke={silver} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m17 27 23-10 21 10" stroke="white" strokeOpacity=".5" strokeLinecap="round" />
      </> : <>
        <circle cx="40" cy="40" r="28" fill={silver} />
        <circle cx="40" cy="40" r="24" fill={smoke} stroke="var(--object-rim-hi)" strokeOpacity=".7" />
        <path d="m30 40 7 7 14-16" stroke="var(--object-symbol)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="61" cy="59" r="7" fill="#4c947c" stroke="var(--object-rim-hi)" strokeWidth="2" />
        <circle cx="59" cy="57" r="2" fill="white" fillOpacity=".28" />
      </>}
    </g>
  </svg>;
}
