"use client";

import { useEffect, useRef, useState } from "react";
import { GlassSurface } from "@/components/ui/glass-surface";
import { Pause, Play } from "@/components/icons";

function timestamp(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

export function AudioPlayer({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;
    // Metadata can arrive before React hydrates the server-rendered player.
    function syncDuration() {
      const seconds = ref.current?.duration ?? 0;
      setDuration(Number.isFinite(seconds) ? seconds : 0);
    }
    syncDuration();
    audio.addEventListener("durationchange", syncDuration);
    return () => audio.removeEventListener("durationchange", syncDuration);
  }, [src]);

  function seek(time: number) {
    if (ref.current && duration) {
      ref.current.currentTime = Math.min(duration, Math.max(0, time));
      setElapsed(ref.current.currentTime);
    }
  }

  async function toggle() {
    const audio = ref.current;
    if (!audio) return;
    if (!audio.paused) return audio.pause();
    if (failed) audio.load();
    setFailed(false);
    try {
      await audio.play();
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setFailed(true);
    }
  }

  const control = "grid size-10 shrink-0 place-items-center rounded-full hover:bg-white/10 focus-visible:outline-2 disabled:opacity-40";
  return (
    <section aria-label={"Pinned song: " + title} className="liquid-audio-player relative isolate w-full max-w-md rounded-3xl p-4 text-white"><GlassSurface />
      <audio ref={ref} src={src} preload="metadata" loop={repeat}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setFailed(true); setPlaying(false); }}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} />
      <div className="flex items-center gap-3">
        <div aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full border border-white/20 bg-[repeating-radial-gradient(#151515_0_2px,#333_3px_4px)]">
          <div className="size-4 rounded-full border-[6px] border-amber-300 bg-black" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-stone-300">Pinned song</p>
          <h3 className="mt-1 text-sm font-medium leading-snug [overflow-wrap:anywhere]">{title}</h3>
        </div>
        <button type="button" className={control + " aria-pressed:text-amber-300"} aria-pressed={repeat}
          aria-label="Repeat song" onClick={() => setRepeat(!repeat)}>
          <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M17 2l4 4-4 4M21 6H7a4 4 0 0 0-4 4v1m4 11-4-4 4-4m-4 4h14a4 4 0 0 0 4-4v-1" />
          </svg>
        </button>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-stone-300 tabular-nums">
        <span>{timestamp(elapsed)}</span>
        <input type="range" className="h-8 min-w-0 flex-1 cursor-pointer accent-amber-300" min={0} max={duration || 1}
          step={0.1} value={elapsed} disabled={!duration} aria-label="Seek" aria-valuetext={timestamp(elapsed)}
          onChange={event => seek(event.target.valueAsNumber)} />
        <span>{duration ? timestamp(duration) : "--:--"}</span>
      </div>
      <div className="flex items-center justify-center gap-4">
        <button type="button" className={control} disabled={!duration} onClick={() => seek(elapsed - 10)} aria-label="Back 10 seconds">−10</button>
        <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle}
          className="grid size-11 place-items-center rounded-full bg-white text-black hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
        </button>
        <button type="button" className={control} disabled={!duration} onClick={() => seek(elapsed + 10)} aria-label="Forward 10 seconds">+10</button>
      </div>
      {failed && <p role="alert" className="mt-2 text-center text-xs">Couldn’t load this song. Press play to retry.</p>}
    </section>
  );
}
