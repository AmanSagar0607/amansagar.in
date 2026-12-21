"use client";
import Image from "next/image";
import { useState } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

export function ProjectLinkPreview({ href, name, image }: { href: string; name: string; image?: string }) {
  const [open, setOpen] = useState(false);
  return <HoverCard open={open} onOpenChange={setOpen} openDelay={180}>
    <HoverCardTrigger asChild><a href={href} target="_blank" rel="noopener noreferrer" onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} className="hero-current-project-link focus-visible:outline-2 focus-visible:outline-offset-4">{name}</a></HoverCardTrigger>
    {image && <HoverCardContent align="start" sideOffset={8} className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-2">
      <div className="relative aspect-video overflow-hidden rounded-xl"><Image src={image} alt={`${name} application screenshot`} fill sizes="352px" className="object-cover object-top" /></div>
      <p className="px-2 pt-2 pb-1 text-xs font-medium">{name} · Project preview</p>
    </HoverCardContent>}
  </HoverCard>;
}
