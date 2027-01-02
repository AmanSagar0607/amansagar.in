"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowUpRight, X } from "@/components/icons";
import { SoundIcon } from "@/components/sound-icon";
import { afterPaint } from "@/lib/after-paint";
import { StoryBar, loadStory } from "./story-bar";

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
  songTitle?: string;
  /** Keep the whole picture in view instead of filling the screen. */
  whole?: boolean;
  /** When it was posted, in milliseconds. */
  postedAt?: number;
  /** Takes likes and replies. */
  open?: boolean;
  title: string;
  caption?: string;
  /** Seconds on screen. A video uses its own length. */
  duration?: number;
}

const isVideo = (url: string) => /\.(mp4|webm|ogg)$/i.test(url) || url.includes("/video/");

const seenKey = "stories-seen";
const seenEvent = "stories-seen-change";
const readSeen = () => { try { return localStorage.getItem(seenKey) ?? ""; } catch { return ""; } };
function markSeen(id: string) {
  const seen = readSeen().split(",").filter(Boolean);
  if (seen.includes(id)) return;
  try { localStorage.setItem(seenKey, [...seen, id].slice(-60).join(",")); } catch { /* Storage can be disabled. */ }
  window.dispatchEvent(new Event(seenEvent));
}
const watchSeen = (changed: () => void) => {
  window.addEventListener(seenEvent, changed);
  window.addEventListener("storage", changed);
  return () => { window.removeEventListener(seenEvent, changed); window.removeEventListener("storage", changed); };
};

/** "5 minutes ago", in the largest unit that fits. */
export function ago(time: number, now = Date.now()) {
  const minutes = Math.floor((now - time) / 60_000);
  if (minutes < 1) return "Just now";
  const [count, unit] = minutes < 60 ? [minutes, "minute"] : minutes < 1440 ? [Math.floor(minutes / 60), "hour"]
    : minutes < 10080 ? [Math.floor(minutes / 1440), "day"] : [Math.floor(minutes / 10080), "week"];
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/** One arc for each story, bright until it has been watched. */
function Ring({ stories, seen }: { stories: Story[]; seen: string[] }) {
  const part = 100 / stories.length;
  const gap = stories.length > 1 ? Math.min(6, part * 0.35) : 0;
  return <svg className="story-ring" viewBox="0 0 72 72" aria-hidden="true">
    {stories.map(({ id }, i) => <circle key={id} cx="36" cy="36" r="34" pathLength="100" data-seen={seen.includes(id) || undefined}
      strokeDasharray={`${part - gap} ${100 - part + gap}`} strokeDashoffset={-(i * part + gap / 2)} />)}
  </svg>;
}

/** A tall picture fills the screen. A square or wide one would lose too much, so it stays whole. */
function frame(element: HTMLImageElement | HTMLVideoElement, whole?: boolean) {
  const [width, height] = element instanceof HTMLImageElement ? [element.naturalWidth, element.naturalHeight] : [element.videoWidth, element.videoHeight];
  element.toggleAttribute("data-fill", !whole && height / width >= 1.2);
}

/** A ringed avatar that opens full-height stories. Hold to pause, tap the left third to go back. */
export function SocialStories({ stories, profile, hand, defaultDuration = 6 }: {
  stories: Story[];
  /** Class of the handwriting font, for the cue beside the avatar. */
  hand?: string;
  profile: { name: string; avatarUrl: string };
  defaultDuration?: number;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [held, setPaused] = useState(false);
  /** Someone is writing or reading replies, so the story waits. */
  const [busy, setBusy] = useState(false);
  /** The whole caption is open. */
  const [reading, setReading] = useState(false);
  const paused = held || busy || reading;
  // The server cannot know what was watched, so it leaves the cue out.
  const seenText = useSyncExternalStore(watchSeen, readSeen, () => undefined);
  const seen = (seenText ?? "").split(",");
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
  /** Seconds of the song that play with a picture. */
  const songPart = (songEnd ?? songStart + 15) - songStart;

  const set = useCallback((next: number | null) => {
    progress.current = 0;
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    setPaused(false);
    setBusy(false);
    setReading(false);
    setReady(false);
    setIndex(next);
  }, []);

  /**
   * Opening or closing a modal restyles the whole page, which is slow enough to notice.
   * So the viewer goes out of sight and quiet first, and the modal ends after that has been shown.
   */
  const show = useCallback((next: number | null) => {
    if (next !== null && next < stories.length) return set(Math.max(0, next));
    const element = dialog.current;
    if (!element?.open) return set(null);
    if ("closing" in element.dataset) return;
    element.dataset.closing = "";
    video.current?.pause();
    audio.current?.pause();
    afterPaint(() => set(null));
  }, [set, stories.length]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (index !== null && !element.open) {
      element.showModal();
      // Otherwise the browser focuses the picture itself and draws a ring around the whole story.
      element.focus();
    }
    if (index === null && element.open) element.close();
    if (index === null) delete element.dataset.closing;
  }, [index]);

  useEffect(() => { if (story && ready) markSeen(story.id); }, [story, ready]);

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
    const began = last;
    const tick = (now: number) => {
      const media = video.current;
      const player = audio.current;
      const played = player && player.currentTime > songStart + 0.05 ? player.currentTime - songStart : 0;
      if (moving) progress.current = media?.duration ? media.currentTime / media.duration : 0;
      // A picture ends exactly when its part of the song does, so the song never starts over.
      else if (story.songUrl && played) progress.current = player?.ended ? 1 : Math.max(progress.current, played / songPart);
      // No song, or one that will not start.
      else if (!story.songUrl || now - began > 2500) progress.current += (now - last) / ((story.songUrl ? songPart : story.duration ?? defaultDuration) * 1000);
      if (player && !moving) player.volume = Math.max(0, Math.min(1, (songPart - played) / 0.6));
      last = now;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, progress.current)})`;
      if (!moving && progress.current >= 1) return show(index + 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, story, ready, paused, moving, muted, defaultDuration, show, songStart, songPart]);

  // Have the next story ready before it is asked for.
  useEffect(() => {
    const next = index === null ? undefined : stories[index + 1];
    if (next?.open) void loadStory(next.id);
    if (next && !isVideo(next.mediaUrl)) new Image().src = next.mediaUrl;
  }, [index, stories]);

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
    if (index === null || (event.target as HTMLElement).closest("input, .story-drawer")) return;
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
        onPointerEnter={() => stories.slice(0, 4).forEach(({ id, open }) => { if (open) void loadStory(id); })}
        aria-label={`${stories.some(({ id }) => !seen.includes(id)) ? "New stories" : "Stories"} from ${profile.name}`} onClick={() => afterPaint(() => show(Math.max(0, stories.findIndex(({ id }) => !seen.includes(id)))))}>
        {avatar}
        <Ring stories={stories} seen={seen} />
        {seenText === "" && <span className={`story-cue ${hand ?? ""}`} aria-hidden="true">tap for my story</span>}
      </button>
      <dialog ref={dialog} tabIndex={-1} className="story-dialog" aria-label={`${profile.name}’s stories`} onClose={() => set(null)} onCancel={(event) => { event.preventDefault(); show(null); }} onKeyDown={keys}
        onClick={(event) => { if (event.target === event.currentTarget) show(null); }}>
        {story && index !== null && <div className="story-card">
          {/* eslint-disable-next-line @next/next/no-img-element -- Soft backdrop behind a wide picture. */}
          {!moving && <img className="story-backdrop" src={story.mediaUrl} alt="" />}
          {moving
            ? <video key={story.id} ref={video} className="story-media" src={story.mediaUrl} playsInline muted={muted || Boolean(story.songUrl)} onLoadedData={(event) => { frame(event.currentTarget, story.whole); setReady(true); }} onEnded={() => show(index + 1)} />
            // eslint-disable-next-line @next/next/no-img-element -- Covers come from any host the CMS allows.
            : <img key={story.id} className="story-media" src={story.mediaUrl} alt={story.title} onLoad={(event) => { frame(event.currentTarget, story.whole); setReady(true); }} onError={() => setReady(true)} />}
          <button type="button" className="story-touch" aria-label="Next story" onPointerDown={press} onPointerUp={release}
            onPointerCancel={() => setPaused(false)} onPointerLeave={() => setPaused(false)}
            onClick={(event) => { if (event.detail === 0) show(index + 1); }} />
          {story.songUrl && <audio key={`song-${story.id}`} ref={audio} src={story.songUrl} muted={muted}
            onLoadedMetadata={(event) => { event.currentTarget.currentTime = songStart; }}
            onTimeUpdate={(event) => { 
              const player = event.currentTarget;
              if (player.currentTime < (songEnd ?? (moving ? Infinity : songStart + songPart))) return;
              // Only a video longer than the song hears it again.
              if (moving) player.currentTime = songStart;
              else player.pause();
            }}
            onEnded={(event) => {
              if (!moving) return;
              event.currentTarget.currentTime = songStart;
              void event.currentTarget.play().catch(() => {});
            }} />}
          <div className="story-top">
            <div className="story-bars" aria-hidden="true">
              {stories.map((item, i) => <i key={item.id}><span ref={i === index ? bar : undefined} style={{ transform: `scaleX(${i < index ? 1 : 0})` }} /></i>)}
            </div>
            <div className="story-who">
              {avatar}
              <div><strong>{profile.name}{story.postedAt && <time dateTime={new Date(story.postedAt).toISOString()}>{ago(story.postedAt)}</time>}</strong>
                {story.songUrl && story.songTitle ? <span className="story-song"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="6.5" cy="18" r="2.5" fill="currentColor" /><circle cx="17.5" cy="16" r="2.5" fill="currentColor" /></svg><bdi>{story.songTitle}</bdi></span> : <span>{story.label}</span>}</div>
              {(moving || story.songUrl) && <button type="button" className="story-sound" aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(!muted)}>
                <SoundIcon on={!muted} />
              </button>}
              <button type="button" aria-label="Close stories" onClick={() => show(null)}><X aria-hidden="true" /></button>
            </div>
          </div>
          <div className="story-foot">
            <div className="story-words">
            {story.caption
              ? <button type="button" aria-expanded={reading} onClick={() => setReading(!reading)}><strong>{story.title}</strong><span>{story.caption}</span></button>
              : <div><strong title={story.title}>{story.title}</strong></div>}
            {story.linkUrl && <Link href={story.linkUrl} aria-label={`Open ${story.title}`} {...(/^https?:/.test(story.linkUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}><ArrowUpRight aria-hidden="true" /></Link>}
            </div>
            {story.open && <StoryBar key={story.id} id={story.id} title={story.title} onBusy={setBusy} />}
          </div>
        </div>}
      </dialog>
    </>
  );
}
