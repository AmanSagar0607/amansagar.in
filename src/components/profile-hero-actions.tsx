"use client";

import { useEffect, useRef, useState } from "react";

export function ProfileHeroActions() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { audio.current?.pause(); }, []);
  async function toggleAudio() {
    const player = audio.current ?? new Audio("/portfolio-intro.wav");
    audio.current = player;
    player.onended = () => setPlaying(false);
    player.onerror = () => setPlaying(false);
    if (!player.paused) { player.pause(); setPlaying(false); return; }
    try { await player.play(); setPlaying(true); } catch { setPlaying(false); }
  }
  const button = "inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background/30 shadow-sm backdrop-blur-xl transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-4";
  return <div className="profile-hero-actions mb-5 flex flex-wrap items-center gap-2">
    <a href="#projects" aria-label="Explore my projects" className={button}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4"><path strokeLinejoin="round" d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" /></svg>
    </a>
    <button type="button" onClick={toggleAudio} aria-label={playing ? "Pause introduction" : "Play introduction"} aria-pressed={playing} className={button}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4"><path strokeLinejoin="round" d="m11 4-6 5H2v6h3l6 5V4Z" /><path strokeLinecap="round" d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></svg>
    </button>
    <a href="mailto:amansagar0307@gmail.com" className="ml-auto inline-flex items-center gap-2 rounded-full border border-border bg-background/30 px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-xl">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground shadow-[0_0_0_3px_var(--border)]" />Available for freelance
    </a>
  </div>;
}
