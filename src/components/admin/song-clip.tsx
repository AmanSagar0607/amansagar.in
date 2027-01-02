"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { clipLimits, defaultClip } from "@/lib/stories";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Picks the part of a song that plays with a story, and plays just that part. */
export function SongClip({ url, start, end, name, onChange }: {
  url: string; start?: number; end?: number; name: string;
  onChange: (clip: { songStart: number; songEnd: number }) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [length, setLength] = useState(0);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  // The song can load before this component is ready to hear about it.
  const measure = () => setLength(Math.floor(audio.current?.duration || 0));
  useEffect(() => { if (audio.current?.readyState) measure(); }, []);
  const from = start ?? 0;
  const to = end ?? Math.min(defaultClip, length || defaultClip);
  const shortest = Math.min(clipLimits.min, length);

  function choose(nextFrom: number, nextTo: number) {
    onChange({ songStart: nextFrom, songEnd: nextTo });
    // Play from the new start, so the change can be heard.
    if (audio.current) audio.current.currentTime = nextFrom;
    setNow(nextFrom);
  }
  function moveStart(value: number) {
    const next = Math.min(value, Math.max(0, length - shortest));
    // The part keeps its length as it slides along the song, until it reaches the end.
    choose(next, Math.min(length, next + (to - from)));
  }
  function moveEnd(value: number) {
    const next = Math.max(shortest, value);
    const nextFrom = Math.max(0, Math.min(from, next - shortest), next - clipLimits.max);
    onChange({ songStart: nextFrom, songEnd: next });
  }
  async function toggle() {
    const player = audio.current;
    if (!player) return;
    if (playing) { player.pause(); return; }
    if (player.currentTime < from || player.currentTime >= to) player.currentTime = from;
    await player.play().catch(() => {});
  }

  return (
    <div className="space-y-3 rounded-md border p-3">
      <audio ref={audio} src={url} preload="metadata"
        onLoadedMetadata={measure}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={(event) => { event.currentTarget.currentTime = from; void event.currentTarget.play().catch(() => {}); }}
        onTimeUpdate={(event) => {
          if (event.currentTarget.currentTime >= to) event.currentTarget.currentTime = from;
          setNow(event.currentTarget.currentTime);
        }} />
      <div className="flex items-center gap-3">
        <Button type="button" size="sm" variant="outline" disabled={!length} aria-label={`${playing ? "Pause" : "Play"} the chosen part for ${name}`} onClick={() => void toggle()}>{playing ? "Pause" : "Play this part"}</Button>
        <p className="text-sm tabular-nums">{clock(from)} to {clock(to)} <span className="text-muted-foreground">({Math.round(to - from)} sec)</span></p>
      </div>
      {length > 0 && <>
        <div className="bg-muted relative h-2 overflow-hidden rounded-full" aria-hidden="true">
          <span className="bg-foreground/35 absolute inset-y-0" style={{ left: `${from / length * 100}%`, width: `${(to - from) / length * 100}%` }} />
          <span className="bg-foreground absolute inset-y-0 w-0.5" style={{ left: `${Math.min(99.5, now / length * 100)}%` }} />
        </div>
        <label className="block text-sm">Start at
          <input type="range" className="accent-foreground w-full" min={0} max={length} step={1} value={from} aria-valuetext={clock(from)} onChange={(event) => moveStart(Number(event.target.value))} />
        </label>
        <label className="block text-sm">End at
          <input type="range" className="accent-foreground w-full" min={0} max={length} step={1} value={to} aria-valuetext={clock(to)} onChange={(event) => moveEnd(Number(event.target.value))} />
        </label>
        <p className="text-muted-foreground text-xs">Between {clipLimits.min} and {clipLimits.max} seconds. A picture stays on screen for as long as this part plays.</p>
      </>}
    </div>
  );
}
