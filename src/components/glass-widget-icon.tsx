"use client";

import { useId } from "react";
import { Github, Play, List, Code, IconBrandX, LayoutGrid, FileText } from "@/components/icons";

const designs = {
  resume: { colors: ["#c6d8ff", "#7a8ee8"], icon: FileText },
  playlist: { colors: ["#7be7cd", "#1399c4"], icon: List },
  voice: { colors: ["#ffaedb", "#ac73e9"], icon: Play },
  github: { colors: ["#a6baff", "#6657c9"], icon: Github },
  "latest-post": { colors: ["#91dcff", "#4278e8"], icon: IconBrandX },
  grid: { colors: ["#ffc8da", "#b888eb"], icon: LayoutGrid },
  stack: { colors: ["#9adffb", "#6e81f0"], icon: Code },
} as const;

export type GlassWidgetIconKind = keyof typeof designs;

export function GlassWidgetIcon({ kind }: { kind: GlassWidgetIconKind }) {
  const id = useId().replace(/:/g, "");
  const { icon: Icon } = designs[kind];
  if (kind === "resume" || kind === "playlist") {
    return <svg aria-hidden="true" viewBox="0 0 80 80" width="72" height="72" className="drop-shadow-[0_4px_5px_#0002]" fill="none">
      <defs>
        <linearGradient id={id + "paper"} x1="15" y1="9" x2="65" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--object-rim-hi, #ffffff)" /><stop offset=".5" stopColor="var(--object-silver, #c7cfd7)" stopOpacity=".7" /><stop offset="1" stopColor="var(--object-rim-lo, #8a97a4)" stopOpacity=".8" />
        </linearGradient>
      </defs>
      {kind === "resume" ? <>
        <path d="M23 10h25l13 14v39a7 7 0 0 1-7 7H23a7 7 0 0 1-7-7V17a7 7 0 0 1 7-7Z" fill={"url(#" + id + "paper)"} stroke="var(--object-rim-hi, white)" strokeWidth="1.5" />
        <path d="M48 11v12a3 3 0 0 0 3 3h10" stroke="var(--object-symbol, #4b5968)" strokeOpacity=".4" />
        <circle cx="30" cy="32" r="5" fill="#839bb8" fillOpacity=".7" />
        <path d="M25 44h26M25 51h26M25 58h17" stroke="var(--object-symbol, #4b5968)" strokeWidth="2.5" strokeLinecap="round" />
      </> : <>
        <rect x="19" y="10" width="46" height="48" rx="12" fill={"url(#" + id + "paper)"} stroke="var(--object-rim-hi, white)" />
        <rect x="12" y="19" width="49" height="49" rx="13" fill={"url(#" + id + "paper)"} stroke="var(--object-rim-hi, white)" strokeWidth="1.5" />
        <path d="M23 33h19M23 41h15M23 49h11" stroke="var(--object-symbol, #4b5968)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="53" cy="57" r="13" fill="#689c91" stroke="var(--object-rim-hi, white)" strokeWidth="1.5" />
        <path d="m50 51 8 6-8 6Z" fill="white" strokeLinejoin="round" />
      </>}
    </svg>;
  }
  return <span aria-hidden="true" className="relative inline-grid size-[72px] shrink-0 place-items-center">
    <svg viewBox="0 0 80 80" fill="none" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={id + "color"} x1="10" y1="8" x2="68" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--object-rim-hi, #f2f5f8)" /><stop offset="1" stopColor="var(--object-rim-lo, #8996a4)" />
        </linearGradient>
        <linearGradient id={id + "glass"} x1="18" y1="14" x2="62" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity=".85" /><stop offset=".55" stopColor="white" stopOpacity=".22" /><stop offset="1" stopColor="white" stopOpacity=".55" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="64" height="64" rx="19" fill={"url(#" + id + "color)"} stroke="white" strokeOpacity=".6" />
      <circle cx="59" cy="21" r="20" fill="white" fillOpacity=".15" />
      <circle cx="39" cy="42" r="24" fill={"url(#" + id + "glass)"} stroke="white" strokeOpacity=".8" />
      <path d="M20 34c3-8 10-13 18-13" stroke="white" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <Icon className="relative size-7 text-[var(--object-symbol,#354352)] drop-shadow-[0_1px_1px_#ffffff88]" />
  </span>;
}
