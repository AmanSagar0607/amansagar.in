"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, List } from "@/components/icons";
import { SocialSpotifyIcon } from "@thesvg/ui-react/social-spotify";
import type { playlistRows } from "@/lib/shared-playlist";
import styles from "./music-dither.module.css";

// Adapted from OpenSourceUI's music-player-card, music-playlist-card, and
// now-playing-bar. Copyright (c) 2026 Bidyut Kundu. See music-window.LICENSE.

export function MusicCover({ src, sizes, loading = false, idle = false, fallback }: {
  src?: string;
  sizes: string;
  loading?: boolean;
  idle?: boolean;
  fallback: ReactNode;
}) {
  const [outcome, setOutcome] = useState<{ src: string; loaded: boolean }>();
  const status = outcome?.src === src ? outcome?.loaded : undefined;
  const pending = loading || Boolean(src && status === undefined);
  return (
    <>
      {src && status !== false ? (
        <Image unoptimized src={src} alt="" fill sizes={sizes} className="object-cover"
          onLoad={() => setOutcome({ src, loaded: true })}
          onError={() => setOutcome({ src, loaded: false })} />
      ) : !pending && !idle && fallback}
      {pending && <span aria-hidden="true" data-slot="music-artwork-loading" className={styles.loader} />}
      {idle && <span aria-hidden="true" data-slot="music-artwork-idle" className={styles.idle} />}
    </>
  );
}

function Artwork({ src, large = false, loading = false, idle = false }: {
  src?: string;
  large?: boolean;
  loading?: boolean;
  idle?: boolean;
}) {
  return (
    <div className={large ? "relative grid aspect-video place-items-center overflow-hidden bg-muted" : "relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted"}>
      <MusicCover key={src} src={src} loading={loading} idle={idle} sizes={large ? "(max-width: 640px) 100vw, 600px" : "44px"}
        fallback={<span aria-hidden="true" className={large ? "text-5xl text-muted-foreground" : "text-lg text-muted-foreground"}>♫</span>} />
    </div>
  );
}

export function MusicPlayerCard({ artwork, loading, idle, children }: {
  artwork?: string;
  loading?: boolean;
  idle?: boolean;
  children?: ReactNode;
}) {
  return (
    <section data-slot="music-player-card" className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <Artwork src={artwork} large loading={loading} idle={idle} />
      <div className="space-y-3 p-3">{children}</div>
    </section>
  );
}

export function MusicPlaylistCard({ url, provider, title, artwork, tracks }: {
  url?: string;
  provider?: string;
  title?: string;
  artwork?: string;
  tracks: ReturnType<typeof playlistRows>;
}) {
  return (
    <section data-slot="music-playlist-card" className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center gap-4 p-4 sm:p-5">
        <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-muted sm:size-20">
          {artwork ? <Image unoptimized src={artwork} alt="" fill sizes="80px" className="object-contain" /> :
            <List aria-hidden="true" className="size-6 text-muted-foreground" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Playlist</p>
          <h3 className="mt-1 truncate text-lg font-semibold tracking-tight">{title ?? "Shared playlist"}</h3>
          <p className="text-xs text-muted-foreground">{tracks.length ? `${tracks.length} featured ${tracks.length === 1 ? "track" : "tracks"}` : provider ?? "No playlist shared yet"}</p>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" aria-label={`Open playlist in ${provider}`} className="flex shrink-0 items-center gap-1.5 rounded-lg border p-2 text-xs hover:bg-muted sm:px-3">
            {provider === "Spotify" && <SocialSpotifyIcon aria-hidden="true" className="size-4" />}
            <span className="hidden sm:inline">{provider}</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
        )}
      </div>
      {tracks.length > 0 && (
        <ol aria-label="Featured playlist tracks" className="divide-y border-t">
          {tracks.map((track, index) => (
            <li key={`${index}-${track.title}`}>
              <a href={track.url} target="_blank" rel="noreferrer" className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-muted/70 focus-visible:-outline-offset-2 sm:px-5">
                <span className="font-mono text-xs text-muted-foreground">{index + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{track.title}</span>
                  {track.artist && <span className="block truncate text-xs text-muted-foreground">{track.artist}</span>}
                </span>
                {track.duration && <span className="font-mono text-xs text-muted-foreground">{track.duration}</span>}
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function NowPlayingBar({ artwork, title, artist, label, url }: {
  artwork?: string;
  title: string;
  artist?: string;
  label: string;
  url: string;
}) {
  return (
    <div data-slot="now-playing-bar" className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2.5">
      <Artwork src={artwork} />
      <a href={url} target="_blank" rel="noreferrer" className="group min-w-0 flex-1 rounded-sm focus-visible:outline-2">
        <span className="block text-[11px] text-muted-foreground">{label}{artist ? ` · ${artist}` : ""}</span>
        <span className="flex items-center gap-1.5 text-sm font-medium group-hover:underline">
          <span className="truncate">{title}</span>
          <ArrowUpRight aria-hidden="true" className="size-3 shrink-0" />
        </span>
      </a>
    </div>
  );
}
