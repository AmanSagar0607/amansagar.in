"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowUpRight, X } from "@/components/icons";
import { SoundIcon } from "@/components/sound-icon";

export interface Story {
  id: string;
  /** Short line under the name, such as "Building". */
  label: string;
  mediaUrl: string;
  linkUrl?: string;
  /** Plays while the story is on screen, in place of a video’s own sound. */
  songUrl?: string;
  /** The part of the song to play, in seconds. */
  songStart?: number;
  songEnd?: number;
  title: string;
  caption?: string;
  /** Seconds on screen. A video uses its own length. */
  duration?: number;
}

const isVideo = (url: string) => /\.(mp4|webm|ogg)$/i.test(url) || url.includes("/video/");

/** A ringed avatar that opens full-height stories. Hold to pause, tap the left third to go back. */
export function SocialStories({ stories, profile, defaultDuration = 6 }: {
  stories: Story[];
  profile: { name: string; avatarUrl: string };
  defaultDuration?: number;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef(0);
  const pressed = useRef(0);
  const pressedY = useRef(0);
  const story = index === null ? undefined : stories[index];
  const moving = story ? isVideo(story.mediaUrl) : false;
  const songStart = story?.songStart ?? 0;
  const songEnd = story?.songEnd;

  const show = useCallback((next: number | null) => {
    progress.current = 0;
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    setPaused(false);
    setReady(false);
    setIndex(next === null || next >= stories.length ? null : Math.max(0, next));
  }, [stories.length]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (index !== null && !element.open) element.showModal();
    if (index === null && element.open) element.close();
  }, [index]);

  // One clock drives the bar for pictures and videos.
  useEffect(() => {
    if (index === null || !story || !ready) return;
    if (moving) {
      if (paused) video.current?.pause();
      // A browser that refuses sound still plays the picture.
      else video.current?.play()?.catch(() => { setMuted(true); });
    }
    // Without motion the reader moves on by hand.
    if (paused || (!moving && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const media = video.current;
      progress.current = moving && media?.duration
        ? media.currentTime / media.duration
        : progress.current + (now - last) / ((story.duration ?? (story.songUrl ? (story.songEnd ? story.songEnd - (story.songStart ?? 0) : 15) : defaultDuration)) * 1000);
      last = now;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, progress.current)})`;
      if (!moving && progress.current >= 1) return show(index + 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, story, ready, paused, moving, muted, defaultDuration, show]);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    if (paused || !ready) player.pause();
    else {
      if (player.currentTime < songStart) player.currentTime = songStart;
      player.play()?.catch(() => { setMuted(true); });
    }
  }, [index, paused, ready, muted, songStart]);

  const press = (event: PointerEvent<HTMLButtonElement>) => { pressed.current = performance.now(); pressedY.current = event.clientY; setPaused(true); };
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    setPaused(false);
    // Swiping down closes, as stories do on a phone.
    if (index !== null && event.clientY - pressedY.current > 90) return show(null);
    // A hold only pauses; a quick tap moves.
    if (index === null || performance.now() - pressed.current > 250) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    show(event.clientX - left < width / 3 ? index - 1 : index + 1);
  };
  const keys = (event: KeyboardEvent) => {
    if (index === null) return;
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  };

  const avatar = (
    // eslint-disable-next-line @next/next/no-img-element -- The avatar can come from any host the CMS allows.
    <img src={profile.avatarUrl} alt="" />
  );
  if (!stories.length) return <span className="story-trigger" data-empty>{avatar}</span>;

  return (
    <>
      <button type="button" className="story-trigger" aria-haspopup="dialog" data-ui-sound="activate"
        aria-label={`See what ${profile.name} is working on`} onClick={() => show(0)}>
        {avatar}
      </button>
      <dialog ref={dialog} className="story-dialog" aria-label={`${profile.name}’s stories`} onClose={() => show(null)} onKeyDown={keys}
        onClick={(event) => { if (event.target === event.currentTarget) show(null); }}>
        {story && index !== null && <div className="story-card">
          {/* eslint-disable-next-line @next/next/no-img-element -- Soft backdrop behind a wide picture. */}
          {!moving && <img className="story-backdrop" src={story.mediaUrl} alt="" />}
          {moving
            ? <video key={story.id} ref={video} className="story-media" src={story.mediaUrl} playsInline muted={muted || Boolean(story.songUrl)} onLoadedData={() => setReady(true)} onEnded={() => show(index + 1)} />
            // eslint-disable-next-line @next/next/no-img-element -- Covers come from any host the CMS allows.
            : <img key={story.id} className="story-media" src={story.mediaUrl} alt={story.title} onLoad={() => setReady(true)} onError={() => setReady(true)} />}
          <button type="button" className="story-touch" aria-label="Next story" onPointerDown={press} onPointerUp={release}
            onPointerCancel={() => setPaused(false)} onPointerLeave={() => setPaused(false)}
            onClick={(event) => { if (event.detail === 0) show(index + 1); }} />
          {story.songUrl && <audio key={story.id} ref={audio} src={story.songUrl} loop={!songEnd} muted={muted}
            onLoadedMetadata={(event) => { event.currentTarget.currentTime = songStart; }}
            onTimeUpdate={(event) => { if (songEnd && event.currentTarget.currentTime >= songEnd) event.currentTarget.currentTime = songStart; }}
            onEnded={(event) => { event.currentTarget.currentTime = songStart; void event.currentTarget.play().catch(() => {}); }} />}
          <div className="story-top">
            <div className="story-bars" aria-hidden="true">
              {stories.map((item, i) => <i key={item.id}><span ref={i === index ? bar : undefined} style={{ transform: `scaleX(${i < index ? 1 : 0})` }} /></i>)}
            </div>
            <div className="story-who">
              {avatar}
              <div><strong>{profile.name}</strong><span>{story.label}</span></div>
              {(moving || story.songUrl) && <button type="button" className="story-sound" aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(!muted)}>
                <SoundIcon on={!muted} />
              </button>}
              <button type="button" aria-label="Close stories" onClick={() => show(null)}><X aria-hidden="true" /></button>
            </div>
          </div>
          <div className="story-foot">
            <div><strong>{story.title}</strong>{story.caption && <p>{story.caption}</p>}</div>
            {story.linkUrl && <Link href={story.linkUrl} aria-label={`Open ${story.title}`} {...(/^https?:/.test(story.linkUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}><ArrowUpRight aria-hidden="true" /></Link>}
          </div>
        </div>}
      </dialog>
    </>
  );
}
