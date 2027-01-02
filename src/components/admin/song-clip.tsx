"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { clipLengths, clipLimits, defaultClip } from "@/lib/stories";

export type Clip = { songStart: number; songEnd: number };
const PEAKS = 10;
const BAR = 6;
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Loudness of the song, ten values a second, each from 0 to 1. */
async function readPeaks(url: string, signal: AbortSignal): Promise<Float32Array> {
  const bytes = await (await fetch(url, { signal })).arrayBuffer();
  const sound = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(bytes);
  const samples = sound.getChannelData(0);
  const step = Math.floor(sound.sampleRate / PEAKS);
  const peaks = new Float32Array(Math.ceil(samples.length / step));
  let loudest = 0.01;
  for (let i = 0; i < peaks.length; i++) {
    let sum = 0;
    const end = Math.min(samples.length, (i + 1) * step);
    for (let at = i * step; at < end; at += 8) sum += samples[at] * samples[at];
    peaks[i] = Math.sqrt(sum / (step / 8));
    loudest = Math.max(loudest, peaks[i]);
  }
  return peaks.map((peak) => peak / loudest);
}

/** Shows the chosen part of a song and opens the picker. */
export function SongClip({ url, start, end, title, story, onChange }: {
  url: string; start?: number; end?: number; title: string; story: string; onChange: (clip: Clip) => void;
}) {
  const [open, setOpen] = useState(false);
  const from = start ?? 0;
  const to = end ?? defaultClip;
  return <>
    <Button type="button" variant="outline" size="sm" aria-label={`Choose the part of the song for ${story}`} onClick={() => setOpen(true)}>
      <span className="tabular-nums">{clock(from)} – {clock(to)}</span><span className="text-muted-foreground">{Math.round(to - from)}s · Edit</span>
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="bg-background! text-foreground gap-0 p-0 backdrop-blur-none! sm:max-w-md [&>button:last-child]:hidden">
        {open && <Picker url={url} title={title || "Your song"} start={from} length={to - from} onCancel={() => setOpen(false)}
          onDone={(clip) => { onChange(clip); setOpen(false); }} />}
      </DialogContent>
    </Dialog>
  </>;
}

/** The window stays in the middle and the song slides under it, as it does when adding music to a story on a phone. */
function Picker({ url, title, start, length: first, onCancel, onDone }: {
  url: string; title: string; start: number; length: number; onCancel: () => void; onDone: (clip: Clip) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const settle = useRef(0);
  const drag = useRef<{ x: number; left: number } | undefined>(undefined);
  const [total, setTotal] = useState(0);
  const [peaks, setPeaks] = useState<Float32Array>();
  const [width, setWidth] = useState(0);
  const [length, setLength] = useState(Math.round(first));
  const [at, setAt] = useState(start);
  const [playing, setPlaying] = useState(false);
  const clip = Math.min(length, total || length);
  const frame = Math.round(width * 0.46);
  const scale = clip ? frame / clip : 0;
  const latest = Math.max(0, total - clip);
  const now = useRef({ at, clip });
  useEffect(() => { now.current = { at, clip }; });

  useEffect(() => {
    const stop = new AbortController();
    // Without the real shape the bars stay even, and everything still works.
    readPeaks(url, stop.signal).then(setPeaks, () => {});
    return () => stop.abort();
  }, [url]);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const size = new ResizeObserver(() => setWidth(box.clientWidth));
    size.observe(box);
    return () => size.disconnect();
  }, []);

  const paint = useCallback(() => {
    const board = canvas.current;
    const ctx = board?.getContext("2d");
    if (!board || !ctx || !width || !scale) return;
    const density = window.devicePixelRatio || 1;
    const height = board.clientHeight;
    board.width = width * density;
    board.height = height * density;
    ctx.scale(density, density);
    ctx.fillStyle = getComputedStyle(board).color;
    const edge = (width - frame) / 2;
    const from = now.current.at;
    // Bars belong to the song, so they move with it instead of flickering.
    const every = BAR / scale;
    for (let i = Math.max(0, Math.floor((from - edge / scale) / every)); i * every <= total; i++) {
      const x = edge + (i * every - from) * scale;
      if (x > width) break;
      const peak = peaks?.[Math.min(peaks.length - 1, Math.floor(i * every * PEAKS))] ?? 0.45 + 0.3 * Math.sin(i * 1.7);
      const tall = Math.max(4, peak * height * 0.62);
      ctx.globalAlpha = x >= edge && x <= edge + frame ? 1 : 0.35;
      ctx.beginPath();
      ctx.roundRect(x - 1.5, (height - tall) / 2, 3, tall, 1.5);
      ctx.fill();
    }
  }, [peaks, width, scale, frame, total]);
  useEffect(paint, [paint, at]);

  // Line the song up with the chosen start once its length is known, and when the length of the part changes.
  useEffect(() => {
    if (track.current && scale && total) track.current.scrollLeft = Math.min(now.current.at, latest) * scale;
  }, [scale, total, latest]);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      const player = audio.current;
      if (player) {
        const { at: from, clip: part } = now.current;
        if (player.currentTime >= from + part || player.currentTime < from - 0.3) player.currentTime = from;
        if (fill.current) fill.current.style.transform = `scaleX(${Math.max(0, Math.min(1, (player.currentTime - from) / part))})`;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  function play(from: number) {
    const player = audio.current;
    if (!player) return;
    player.currentTime = from;
    void player.play().catch(() => {});
  }
  function scrolled() {
    if (!track.current || !scale || !total) return;
    const next = Math.round(Math.min(latest, Math.max(0, track.current.scrollLeft / scale)) * 10) / 10;
    if (Math.abs(next - at) < 0.05) return;
    setAt(next);
    if (fill.current) fill.current.style.transform = "scaleX(0)";
    // Play the new part once the song has stopped moving.
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => { if (!drag.current) play(next); }, 220);
  }
  const nudge = (by: number) => { if (track.current) track.current.scrollLeft = Math.min(latest, Math.max(0, at + by)) * scale; };
  const grab = (event: PointerEvent<HTMLDivElement>) => {
    // Touch already scrolls. A mouse needs to be able to pull the song along.
    if (event.pointerType !== "mouse" || !track.current) return;
    drag.current = { x: event.clientX, left: track.current.scrollLeft };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pull = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current && track.current) track.current.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
  };
  const drop = () => { if (drag.current) { drag.current = undefined; play(now.current.at); } };

  const lengths = clipLengths.filter((value) => value <= Math.max(total, clipLimits.min));
  return (
    <div className="select-none">
      <audio ref={audio} src={url} preload="auto" onLoadedMetadata={(event) => setTotal(event.currentTarget.duration || 0)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => play(at)} />
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b px-2 py-2">
        <Button type="button" variant="ghost" className="justify-self-start" onClick={onCancel}>Cancel</Button>
        <DialogTitle className="max-w-44 truncate text-center text-sm font-semibold">{title}</DialogTitle>
        <Button type="button" variant="ghost" className="justify-self-end font-semibold" disabled={!total}
          onClick={() => onDone({ songStart: at, songEnd: Math.round((at + clip) * 10) / 10 })}>Done</Button>
      </div>
      <DialogDescription className="text-muted-foreground px-4 pt-4 text-center text-xs">Slide the song until the part you want is inside the box.</DialogDescription>
      <div className="flex items-center justify-between px-5 pt-4">
        <label className="relative grid size-12 place-items-center rounded-full border-2 text-sm font-semibold tabular-nums focus-within:outline-2 focus-within:outline-offset-2">
          {clip < length ? Math.floor(clip) : length}
          <select aria-label="Length in seconds" className="absolute inset-0 cursor-pointer opacity-0" value={length} onChange={(event) => setLength(Number(event.target.value))}>
            {(lengths.includes(length) ? lengths : [...lengths, length].sort((a, b) => a - b)).map((value) => <option key={value} value={value}>{value} seconds</option>)}
          </select>
        </label>
        <p className="text-lg font-semibold tabular-nums" aria-live="off">{clock(at)}</p>
        <button type="button" disabled={!total} aria-label={playing ? "Pause" : "Play"} className="bg-foreground text-background grid size-12 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
          onClick={() => (playing ? audio.current?.pause() : play(at))}>
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d={playing ? "M7 7h10v10H7z" : "M8.5 5.5v13l10-6.5z"} /></svg>
        </button>
      </div>
      <div className="relative my-5 h-20">
        <div ref={track} role="slider" tabIndex={0} aria-label="Start of the part" aria-valuemin={0} aria-valuemax={Math.round(latest)} aria-valuenow={Math.round(at)} aria-valuetext={`${clock(at)} to ${clock(at + clip)}`}
          className="absolute inset-0 cursor-grab touch-pan-x overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
          onScroll={scrolled} onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop}
          onKeyDown={(event) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
            if (by) { event.preventDefault(); nudge(by); }
          }}>
          <div style={{ width: width + latest * scale, height: 1 }} />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 overflow-hidden rounded-xl" style={{ width: frame, boxShadow: "inset 0 0 0 3px #e1306c" }}>
          <span ref={fill} className="absolute inset-0 origin-left bg-[#e1306c]/30" style={{ transform: "scaleX(0)" }} />
          <i className="absolute top-1/2 left-1 h-6 w-1 -translate-y-1/2 rounded-full bg-[#e1306c]" /><i className="absolute top-1/2 right-1 h-6 w-1 -translate-y-1/2 rounded-full bg-[#e1306c]" />
        </div>
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
        {!total && <p role="status" className="text-muted-foreground absolute inset-0 grid place-items-center text-sm">Loading the song…</p>}
      </div>
      {/* Where the part sits in the whole song. */}
      <div aria-hidden="true" className="bg-foreground/15 relative mx-5 mb-6 h-1 rounded-full">
        {total > 0 && <span className="absolute inset-y-0 min-w-1.5 rounded-full bg-[#e1306c]" style={{ left: `${at / total * 100}%`, width: `${clip / total * 100}%` }} />}
      </div>
    </div>
  );
}
