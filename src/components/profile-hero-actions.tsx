"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useEffect, useState, type ReactNode } from "react";

export function ProfileHeroActions({ bio, contact }: { bio?: ReactNode; contact?: { email: string; availability: string } }) {
  const [tapSounds, setTapSounds] = useState(false);
  useEffect(() => { try { setTapSounds(localStorage.getItem("tap-sounds") === "on"); } catch {} }, []);
  function toggleSounds() {
    const next = !tapSounds;
    setTapSounds(next);
    try { localStorage.setItem("tap-sounds", next ? "on" : "off"); } catch {}
    window.dispatchEvent(new CustomEvent("tap-sounds-change", { detail: next }));
  }
  const button = "inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background/30 shadow-sm backdrop-blur-xl transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-4";
  return <div className="profile-hero-actions mb-5 flex flex-wrap items-center gap-2">
    <button data-tap-toggle type="button" onClick={toggleSounds} aria-pressed={tapSounds} aria-label={tapSounds ? "Disable interface sounds" : "Enable interface sounds"} className={button} title={tapSounds ? "Disable interface sounds" : "Enable interface sounds"}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
        <path strokeLinejoin="round" d="m11 4-6 5H2v6h3l6 5V4Z" />
        {tapSounds ? <path strokeLinecap="round" d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /> : <path strokeLinecap="round" d="m16 9 6 6m0-6-6 6" />}
      </svg>
    </button>
    <div className="ml-auto flex flex-col items-end gap-1">
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-background/30 px-3 text-xs font-medium shadow-sm backdrop-blur-xl hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-4">
          <span aria-hidden="true" className="grid size-3 shrink-0 place-items-center"><span className="block size-1.5 rounded-full bg-current" /></span>
          Hire me
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-w-[calc(100vw-2rem)] space-y-3 rounded-2xl">
        <h2 className="font-semibold">Let’s work together</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{contact?.availability ?? "Open to engineering collaborations"}</p>
        <a href={`mailto:${contact?.email ?? "amansagar0307@gmail.com"}`} className="flex min-h-11 items-center rounded-xl border px-3 text-sm hover:bg-accent focus-visible:outline-2">Send an email ↗</a>
        <a href="https://calendly.com/amansagar0307/30min" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-xl border px-3 text-sm hover:bg-accent focus-visible:outline-2">Book an intro call ↗</a>
      </PopoverContent>
    </Popover>
    {bio}
    </div>
  </div>;
}
