"use client";

import type { CSSProperties, ReactNode } from "react";
import type { StudioLayout } from "@/lib/studio-layout";
import { useStudioLayout } from "./studio-tools";

/** The same introduction beside either layout. Only the chosen one is mounted. */
export function HomeLayout({ initial, style, identity, focus, wall }: { initial: StudioLayout; style: CSSProperties; identity: ReactNode; focus: ReactNode; wall: ReactNode }) {
  const layout = useStudioLayout(initial);
  return (
    <main className={`studio-home home-page${layout === "focus" ? " studio-two" : ""}`} style={style}>
      {identity}
      {layout === "wall" ? wall : focus}
    </main>
  );
}
