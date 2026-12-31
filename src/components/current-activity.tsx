"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { LiquidMusicCard } from "@/components/ui/liquid-music-card";
import { Play } from "@/components/icons";
import { isPinnedAudioUrl, musicEmbed, type Activity, type Track } from "@/lib/current-activity";
import { playlistRows, playlistTrackText } from "@/lib/shared-playlist";
import { AudioPlayer } from "@/components/ui/audio-player";
import { MusicCover, MusicPlayerCard, MusicPlaylistCard } from "@/components/ui/music-window";
import { MusicIdleCard } from "@/components/ui/music-idle-card";
import { usePathname } from "next/navigation";
import { PixelAman } from "./pixel-aman";
import { PixelSantaCap } from "./winter/decorations";

type DisplayTrack = Track & { artworkPending?: boolean };
const Playback = createContext<DisplayTrack | null | undefined>(null);

function sameTrack(a: Track | null | undefined, b: Track | null | undefined) {
  return Boolean(a && b && a.title === b.title && a.artist === b.artist && a.provider === b.provider);
}


/** The current track as a short line of text. */
export function MusicStatus({ quiet = false }: { quiet?: boolean }) {
  const track = useContext(Playback);
  if (quiet && !track) return null;
  return <>{track ? track.title : track === null ? "nothing playing" : "checking"}</>;
}

export function MusicLauncherPreview() {
  const track = useContext(Playback);
  if (track === null) return <span aria-hidden="true"><MusicIdleCard compact /></span>;
  return (
    <span aria-hidden="true" className="block w-full p-4 text-left">
      <span className="flex items-center gap-3">
        <span className="relative block size-14 shrink-0 overflow-hidden rounded-xl bg-foreground/5">
          <MusicCover key={track?.artwork} src={track?.artwork} sizes="56px" loading={track === undefined || track?.artworkPending}
            fallback={<span className="grid size-full place-items-center text-2xl">♫</span>} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[9px] uppercase tracking-widest text-muted-foreground">Listening now</span>
          <span className="mt-1 block truncate text-sm font-semibold">{track?.title ?? "Music"}</span>
          <span className="block truncate text-xs text-muted-foreground">{track?.artist ?? "Checking activity…"}</span>
        </span>
      </span>
      <span className="mt-4 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{track?.provider ?? "Live activity"}</span>
        <span className="grid size-8 place-items-center rounded-full border border-foreground/15 bg-foreground/5"><Play className="size-3.5" /></span>
      </span>
    </span>
  );
}

export function PlaybackProvider({ live, refreshInterval = 30_000, pinnedTrack, children }: {
  live: boolean;
  pinnedTrack?: Track;
  refreshInterval?: number;
  children: ReactNode;
}) {
  const [track, setTrack] = useState<DisplayTrack | null>();
  useEffect(() => {
    if (!live) return;
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController;
    let detailsController: AbortController | undefined;
    let current: Track | null = null;
    let details: Track | null = null;

    function show(result: Track | null) {
      if (!sameTrack(current, result)) {
        detailsController?.abort();
        detailsController = undefined;
        details = null;
      }
      current = result;
      setTrack(result && details ? details :
        result && { ...result, artworkPending: result.provider === "Apple Music" && !result.artwork });
      if (result?.provider !== "Apple Music" || details || detailsController) return;

      const request = new AbortController();
      detailsController = request;
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]);
      void fetch("/api/now-playing?details=1", { cache: "no-store", signal })
        .then(async (response) => response.ok ? await response.json() as Track | null : null)
        .then((enriched) => {
          if (request.signal.aborted || !current || !enriched || !sameTrack(current, enriched)) return;
          details = enriched;
          setTrack(enriched);
        })
        .catch(() => {})
        .finally(() => {
          if (detailsController !== request || request.signal.aborted) return;
          detailsController = undefined;
          if (!details && current) {
            details = current;
            setTrack(current);
          }
        });
    }

    async function update() {
      clearTimeout(timer);
      controller?.abort();
      if (document.hidden) return;
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch("/api/now-playing", { cache: "no-store", signal });
        const result: Track | null = response.ok ? await response.json() : null;
        if (!signal.aborted) show(result);
      } catch {
        if (!signal.aborted) show(null);
      }
      if (!signal.aborted) timer = setTimeout(update, refreshInterval);
    }
    void update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      controller?.abort();
      detailsController?.abort();
      clearTimeout(timer);
    };
  }, [live, refreshInterval]);
  return <Playback.Provider value={live ? track : pinnedTrack ?? null}>{children}</Playback.Provider>;
}

export function PageAvatar({ activity }: { activity: Activity }) {
  const path = usePathname();
  if (path === "/" || path.startsWith("/admin")) return null;
  return <div className="fixed bottom-5 left-4 z-40"><ActivityAvatar activity={activity} /></div>;
}

export function ActivityAvatar({ activity }: { activity: Activity }) {
  const track = useContext(Playback);
  return <PixelAman hat={<PixelSantaCap />} listening={activity.reactive && !!track} coding={activity.reactive && activity.building} />;
}

export function Listening({ activity }: { activity: Activity }) {
  const track = useContext(Playback);
  const pinned = activity.music === "pick";
  const url = track?.url ?? (pinned ? activity.url : "");
  const title = track?.title ?? (pinned ? activity.pick : "");
  const embed = musicEmbed(url);


  return (
    <div className="grid w-full min-w-0 gap-3">
      {pinned && isPinnedAudioUrl(url) ? <AudioPlayer key={url} src={url} title={title} /> : url ? (
        <LiquidMusicCard artwork={track?.artwork} loading={track?.artworkPending}
          title={track?.explicit ? title + " (Explicit)" : title} artist={track?.artist}
          provider={track?.provider ?? embed?.provider} url={url} listening={Boolean(track)} />
      ) : track === undefined ? (
        <MusicPlayerCard loading>
          <p role="status" className="px-1 text-sm text-muted-foreground">Checking music activity…</p>
        </MusicPlayerCard>
      ) : <MusicIdleCard provider={activity.music === "apple-live" ? "Apple Music" : activity.music === "live" ? "Spotify" : "Music"} />}
    </div>
  );
}

export function SharedPlaylist({ url, tracks }: { url?: string; tracks?: string }) {
  const provider = url ? musicEmbed(url)?.provider : undefined;
  const [cover, setCover] = useState<{ url: string; title?: string; artwork?: string }>();
  useEffect(() => {
    if (provider !== "Spotify" || !url) return;
    const request = new AbortController();
    void fetch("/api/playlist-cover", { signal: request.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (!request.signal.aborted && result?.url === url) setCover(result);
      })
      .catch(() => {});
    return () => request.abort();
  }, [provider, url]);
  const metadata = cover?.url === url ? cover : undefined;
  return (
    <MusicPlaylistCard url={provider ? url : undefined} provider={provider} title={metadata?.title} artwork={metadata?.artwork}
      tracks={provider ? playlistRows(playlistTrackText(url, tracks), provider) : []} />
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
