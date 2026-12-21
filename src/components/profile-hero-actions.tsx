"use client";

import { useEffect, useState, type ReactNode } from "react";

export function ProfileHeroActions({ bio }: { bio?: ReactNode }) {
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
    <a href="mailto:amansagar0307@gmail.com" className="ml-auto inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-border bg-background/30 px-3 text-xs font-medium shadow-sm backdrop-blur-xl hover:bg-foreground/10">
      <span aria-hidden="true" className="relative size-1.5">
        <span className="absolute inset-0 rounded-full bg-foreground/40 motion-safe:animate-ping" />
        <span className="absolute inset-0 rounded-full bg-foreground" />
      </span>
      Hire me
    </a>
    {bio}
    </div>
  </div>;
}
