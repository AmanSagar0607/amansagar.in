"use client";

import { useId } from "react";
import { Github, Play, List, Code, MessageCircle, LayoutGrid, FileText } from "@/components/icons";

const designs = {
  resume: { colors: ["#c6d8ff", "#7a8ee8"], icon: FileText },
  playlist: { colors: ["#7be7cd", "#1399c4"], icon: List },
  voice: { colors: ["#ffaedb", "#ac73e9"], icon: Play },
  github: { colors: ["#a6baff", "#6657c9"], icon: Github },
  "latest-post": { colors: ["#91dcff", "#4278e8"], icon: MessageCircle },
  grid: { colors: ["#ffc8da", "#b888eb"], icon: LayoutGrid },
  stack: { colors: ["#9adffb", "#6e81f0"], icon: Code },
} as const;

export type GlassWidgetIconKind = keyof typeof designs;

export function GlassWidgetIcon({ kind }: { kind: GlassWidgetIconKind }) {
  const id = useId().replace(/:/g, "");
  const { colors, icon: Icon } = designs[kind];
  return <span aria-hidden="true" className="relative inline-grid size-[72px] shrink-0 place-items-center">
    <svg viewBox="0 0 80 80" fill="none" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={id + "color"} x1="10" y1="8" x2="68" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor={colors[0]} /><stop offset="1" stopColor={colors[1]} />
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
    <Icon className="relative size-7 text-[#20365c] drop-shadow-[0_1px_1px_#ffffff88]" />
  </span>;
}
