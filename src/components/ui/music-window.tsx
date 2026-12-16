"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, List } from "@/components/icons";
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

export function MusicPlaylistCard({ url, provider, children }: {
  url?: string;
  provider?: string;
  children?: ReactNode;
}) {
  return (
    <section data-slot="music-playlist-card" className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center gap-3 p-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br from-emerald-300 to-teal-700 text-emerald-950">
          <List aria-hidden="true" className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">Playlist</h3>
          <p className="text-xs text-muted-foreground">{provider ?? "No playlist shared yet"}</p>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" aria-label={`Open playlist in ${provider}`} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-muted">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        )}
      </div>
      {children && <div className="border-t p-2">{children}</div>}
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
