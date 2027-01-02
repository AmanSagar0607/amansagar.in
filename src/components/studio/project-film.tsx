"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { SoundIcon } from "@/components/sound-icon";
import { whenWatched } from "@/lib/when-watched";

export type FilmSource = {
  src: string;
  poster: string;
  /** Width over height. */
  ratio?: number;
};
type Film = { video: RefObject<HTMLVideoElement | null>; playing: boolean; heard: boolean; setPlaying: (on: boolean) => void; togglePlay: () => void; toggleSound: () => void };

/** Plays a silent film on hover, or while it is on screen for touch and for `always`. Nothing is downloaded before that, apart from the poster. */
export function useFilm(always = false): Film {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  // A visitor's own pause outlasts scrolling away and back.
  const held = useRef(false);

  useEffect(() => {
    const film = video.current;
    if (!film) return;
    const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) held.current = true;
    const still = held.current;
    const change = (watched: boolean) => {
      if (watched) {
        if (!held.current) void film.play().catch(() => {});
        return;
      }
      film.pause();
      // A pause made during one hover does not last into the next.
      if (!always) held.current = still;
      // Sound never comes back by itself.
      film.muted = true;
      setHeard(false);
      // A card goes back to its title, rather than stopping on whichever frame was showing.
      if (!always && film.currentTime > 0) {
        film.load();
        setPlaying(false);
      }
    };
    if (!always) return whenWatched(film, film.closest("li, .studio-cell") ?? film, change);
    const seen = new IntersectionObserver(([entry]) => change(entry.isIntersecting), { threshold: 0.3 });
    seen.observe(film);
    return () => seen.disconnect();
  }, [always]);

  function togglePlay() {
    const film = video.current;
    if (!film) return;
    held.current = !film.paused;
    if (film.paused) void film.play().catch(() => {});
    else film.pause();
  }
  function toggleSound() {
    const film = video.current;
    if (!film) return;
    film.muted = heard;
    setHeard(!heard);
    if (!heard && film.paused) { held.current = false; void film.play().catch(() => {}); }
  }
  return { video, playing, heard, setPlaying, togglePlay, toggleSound };
}

export function FilmPicture({ film, source }: { film: Film; source: FilmSource }) {
  return <video ref={film.video} className="film" src={source.src} poster={source.poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
    onPlay={() => film.setPlaying(true)} onPause={() => film.setPlaying(false)} />;
}

export function FilmControls({ film, title }: { film: Film; title: string }) {
  return (
    <span className="film-controls" data-paused={!film.playing || undefined}>
      <button type="button" aria-label={`${film.playing ? "Pause" : "Play"} the ${title} film`} onClick={film.togglePlay}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={film.playing ? "M7 5.5h3.4v13H7zM13.6 5.5H17v13h-3.4z" : "M8.5 5.5v13l10-6.5z"} /></svg>
      </button>
      <button type="button" aria-label={`Turn ${title} film sound ${film.heard ? "off" : "on"}`} onClick={film.toggleSound}><SoundIcon on={film.heard} /></button>
    </span>
  );
}

/** A film on its own, such as the one that opens a project page. */
export function ProjectFilm({ source, title, label, ratio }: { source: FilmSource; title: string; label: string; ratio: string | number }) {
  const film = useFilm(true);
  return <div className="film-frame" role="group" aria-label={label} style={{ aspectRatio: ratio }}><FilmPicture film={film} source={source} /><FilmControls film={film} title={title} /></div>;
}
