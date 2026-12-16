"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SocialSpotifyIcon } from "@thesvg/ui-react/social-spotify";
import { ArrowUpRight, Play } from "@/components/icons";
import { isPinnedAudioUrl, musicEmbed, type Activity, type Track } from "@/lib/current-activity";
import { AudioPlayer } from "@/components/ui/audio-player";
import { PixelAman } from "./pixel-aman";

const Playback = createContext<Track | null>(null);

export function PlaybackProvider({ live, children }: { live: boolean; children: ReactNode }) {
  const [track, setTrack] = useState<Track | null>(null);
  useEffect(() => {
    if (!live) return;
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController;
    async function update() {
      clearTimeout(timer);
      controller?.abort();
      if (document.hidden) return;
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch("/api/now-playing", { cache: "no-store", signal });
        const result = response.ok ? await response.json() : null;
        if (!signal.aborted) setTrack(result);
      } catch {
        if (!signal.aborted) setTrack(null);
      }
      if (!signal.aborted) timer = setTimeout(update, 30000);
    }
    void update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      controller?.abort();
      clearTimeout(timer);
    };
  }, [live]);
  return <Playback.Provider value={live ? track : null}>{children}</Playback.Provider>;
}

export function ActivityAvatar({ activity }: { activity: Activity }) {
  const track = useContext(Playback);
  return <PixelAman listening={activity.reactive && !!track} coding={activity.reactive && activity.building} />;
}

export function Listening({ activity, fallback = null }: { activity: Activity; fallback?: ReactNode }) {
  const track = useContext(Playback);
  const pinned = activity.music === "pick";
  if (pinned && isPinnedAudioUrl(activity.url)) return (
    <AudioPlayer key={activity.url} src={activity.url} title={activity.pick} />
  );
  if (!track && !pinned) return fallback;
  const url = track?.url ?? activity.url;
  return <MusicPick key={url} url={url} title={track?.title ?? activity.pick} track={track} pinned={pinned} />;
}

function MusicPick({ url, title, track, pinned }: { url: string; title: string; track: Track | null; pinned: boolean }) {
  const [showPlayer, setShowPlayer] = useState(false);
  const embed = musicEmbed(url);
  const provider = track?.provider ?? embed?.provider ?? "Spotify";
  return (
    <div className="grid w-full max-w-md gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="group flex w-fit max-w-full items-center gap-2 rounded-md text-sm focus-visible:outline-2">
          {provider === "Spotify" && <SocialSpotifyIcon className="size-5 shrink-0" aria-label="Spotify" />}
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <span className="text-muted-foreground">{pinned ? `${provider} pick` : "Listening to"} · </span>
            <span className="group-hover:underline">{title}</span>
            {track?.explicit && <span className="ml-1 text-xs" aria-label="Explicit">(E)</span>}
            {track && <span className="text-muted-foreground"> — {track.artist}</span>}
            {track?.provider && <span className="text-muted-foreground"> · {track.provider}</span>}
          </span>
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
        </a>
        {embed && <button type="button" aria-expanded={showPlayer} onClick={() => setShowPlayer(!showPlayer)}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs hover:bg-muted">
          {!showPlayer && <Play aria-hidden className="size-3" />}
          {showPlayer ? "Close player" : "Open player"}
        </button>}
      </div>
      {embed && showPlayer && <iframe title={`${provider} player for ${title}`} src={embed.src}
        allow="autoplay; encrypted-media" height={embed.height} className="w-full rounded-xl" />}
    </div>
  );
}

export function LocalTime({ timezone }: { timezone: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-IN", { timeZone: timezone, hour: "numeric", minute: "2-digit", timeZoneName: "short" });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, [timezone]);
  return time ? <span className="font-normal text-muted-foreground tabular-nums"> · {time}</span> : null;
}
