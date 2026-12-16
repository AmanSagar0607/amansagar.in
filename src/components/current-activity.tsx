"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Play } from "@/components/icons";
import { isPinnedAudioUrl, musicEmbed, type Activity, type Track } from "@/lib/current-activity";
import { playlistRows, playlistTrackText } from "@/lib/shared-playlist";
import { AudioPlayer } from "@/components/ui/audio-player";
import { MusicCover, MusicPlayerCard, MusicPlaylistCard, NowPlayingBar } from "@/components/ui/music-window";
import { MusicIdleCard } from "@/components/ui/music-idle-card";
import { PixelAman } from "./pixel-aman";

type DisplayTrack = Track & { artworkPending?: boolean };
const Playback = createContext<DisplayTrack | null | undefined>(null);

function sameTrack(a: Track | null | undefined, b: Track | null | undefined) {
  return Boolean(a && b && a.title === b.title && a.artist === b.artist && a.provider === b.provider);
}

export function MusicLauncherPreview() {
  const track = useContext(Playback);
  if (track === null) return <span aria-hidden="true"><MusicIdleCard compact /></span>;
  return (
    <span aria-hidden="true" className="grid w-full gap-2.5 rounded-xl border border-white/10 bg-linear-to-br from-[#352238] via-[#24203c] to-[#131628] p-2.5 text-white">
      <span className="relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_30%_20%,#ad647f,#5b427a_50%,#252543)]">
        <MusicCover key={track?.artwork} src={track?.artwork} sizes="160px" loading={track === undefined || track?.artworkPending} fallback={
          <span className="grid size-16 place-items-center rounded-full border border-white/20 bg-[repeating-radial-gradient(circle,#271d36_0_3px,#382a4b_4px_6px)]">
            <span className="size-5 rounded-full border-[7px] border-[#dc8cae] bg-[#382a4b]" />
          </span>
        } />
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-left text-xs font-semibold">{track?.title ?? "Music"}</span>
          <span className="block truncate text-left text-[10px] text-white/70">{track?.artist ?? "Checking activity…"}</span>
        </span>
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8a2bf] text-[#251627]"><Play className="size-3" /></span>
      </span>
    </span>
  );
}

export function PlaybackProvider({ live, refreshInterval = 30_000, children }: {
  live: boolean;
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
  return <Playback.Provider value={live ? track : null}>{children}</Playback.Provider>;
}

export function ActivityAvatar({ activity }: { activity: Activity }) {
  const track = useContext(Playback);
  return <PixelAman listening={activity.reactive && !!track} coding={activity.reactive && activity.building} />;
}

export function Listening({ activity }: { activity: Activity }) {
  const track = useContext(Playback);
  const pinned = activity.music === "pick";
  const url = track?.url ?? (pinned ? activity.url : "");
  const title = track?.title ?? (pinned ? activity.pick : "");
  const embed = musicEmbed(url);
  const label = track ? "Listening to" : embed ? `${embed.provider} pick` : "Pinned song";

  return (
    <div className="grid w-full min-w-0 gap-3">
      {pinned && isPinnedAudioUrl(url) ? <AudioPlayer key={url} src={url} title={title} /> : url ? (
        <MusicPlayerCard artwork={track?.artwork} loading={track?.artworkPending}>
          <NowPlayingBar artwork={track?.artwork} title={track?.explicit ? `${title} (Explicit)` : title}
            artist={[track?.artist, track?.provider].filter(Boolean).join(" · ")} label={label} url={url} />
          {embed?.provider === "Spotify" && <iframe key={url} title={`${embed.provider} player for ${title}`} src={embed.src}
            allow="autoplay; encrypted-media" height={embed.height} className="w-full rounded-xl" />}
        </MusicPlayerCard>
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
