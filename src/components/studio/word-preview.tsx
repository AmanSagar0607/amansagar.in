"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

/** A word that shows a small card on hover or focus. The link works without the card. */
export function WordPreview({ href, card, plain = false, children }: { href: string; card: ReactNode; plain?: boolean; children: ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <HoverCard openDelay={120} closeDelay={160}>
      <HoverCardTrigger asChild>
        <Link href={href} className={plain ? undefined : "studio-word"} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</Link>
      </HoverCardTrigger>
      {card && <HoverCardContent side="top" align="start" sideOffset={8} collisionPadding={16} className="studio-hover-card">{card}</HoverCardContent>}
    </HoverCard>
  );
}
