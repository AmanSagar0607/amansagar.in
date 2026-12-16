"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { isPinnedAudioUrl, musicEmbed, type Activity, type Track } from "@/lib/current-activity";
import { AudioPlayer } from "@/components/ui/audio-player";
import { MusicPlayerCard, MusicPlaylistCard, NowPlayingBar } from "@/components/ui/music-window";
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

export function Listening({ activity }: { activity: Activity }) {
  const track = useContext(Playback);
  const [openPlayer, setOpenPlayer] = useState<{ kind: "track" | "playlist"; url: string }>();
  const pinned = activity.music === "pick";
  const url = track?.url ?? (pinned ? activity.url : "");
  const title = track?.title ?? (pinned ? activity.pick : "");
  const embed = musicEmbed(url);
  const playlist = activity.playlistUrl ? musicEmbed(activity.playlistUrl) : null;
  const trackOpen = openPlayer?.kind === "track" && openPlayer.url === url;
  const playlistOpen = openPlayer?.kind === "playlist" && openPlayer.url === activity.playlistUrl;
  const label = track ? "Listening to" : embed ? `${embed.provider} pick` : "Pinned song";

  function toggle(kind: "track" | "playlist", url: string, expanded: boolean) {
    setOpenPlayer(expanded ? undefined : { kind, url });
  }

  return (
    <div className="grid w-full min-w-0 gap-3">
      {pinned && isPinnedAudioUrl(url) ? <AudioPlayer key={url} src={url} title={title} /> : url ? (
        <MusicPlayerCard artwork={track?.artwork}>
          <NowPlayingBar artwork={track?.artwork} title={track?.explicit ? `${title} (Explicit)` : title}
            artist={[track?.artist, track?.provider].filter(Boolean).join(" · ")} label={label} url={url} expanded={trackOpen}
            onToggle={embed ? () => toggle("track", url, trackOpen) : undefined} />
          {embed && trackOpen && <iframe key={url} title={`${embed.provider} player for ${title}`} src={embed.src}
            allow="autoplay; encrypted-media" height={embed.height} className="w-full rounded-xl" />}
        </MusicPlayerCard>
      ) : <p className="rounded-xl border px-4 py-3 text-sm text-muted-foreground">No track is shared right now.</p>}
      <MusicPlaylistCard url={playlist ? activity.playlistUrl : undefined} provider={playlist?.provider} expanded={playlistOpen}
        onToggle={() => toggle("playlist", activity.playlistUrl ?? "", playlistOpen)}>
        {playlist && playlistOpen && <iframe key={activity.playlistUrl} title={`${playlist.provider} playlist`} src={playlist.src}
          allow="autoplay; encrypted-media" height={playlist.height} className="w-full rounded-xl" />}
      </MusicPlaylistCard>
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
