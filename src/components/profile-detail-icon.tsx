"use client";

import { useId } from "react";

/** Layered app objects: tinted backing, optical glass, then a raised symbol. */
export function ProfileDetailIcon({ kind }: { kind: "focus" | "current" | "location" | "availability" | "stack" }) {
  const id = useId().replace(/:/g, "");
  const silver = "url(#" + id + "silver)";
  const smoke = "url(#" + id + "smoke)";
  return <svg className="profile-app-icon" data-kind={kind} viewBox="0 0 80 80" width="72" height="72" fill="none" aria-hidden="true">
    <defs>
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
        <path d="m9 27 20-7 22 7 20-7v42l-20 7-22-7-20 7Z" fill={smoke} stroke={silver} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M29 21v40m22-33v40M11 51l17-8 23 10 18-9" stroke={silver} strokeOpacity=".6" />
        <path d="M46 10a12 12 0 0 0-12 12c0 10 12 22 12 22s12-12 12-22a12 12 0 0 0-12-12Z" fill="#a85d61" stroke="#e2b9b9" />
        <circle cx="46" cy="22" r="4" fill="#ead5d4" /><path d="M38 19c1-3 3-5 6-6" stroke="white" strokeOpacity=".45" strokeLinecap="round" />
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
