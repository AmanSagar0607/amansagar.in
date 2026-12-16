import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowUpRight, Play } from "@/components/icons";

// Adapted from OpenSourceUI's music-player-card, music-playlist-card, and
// now-playing-bar. Copyright (c) 2026 Bidyut Kundu. See music-window.LICENSE.

function Artwork({ src, large = false }: { src?: string; large?: boolean }) {
  return (
    <div className={large ? "relative grid aspect-video place-items-center overflow-hidden bg-muted" : "relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted"}>
      {src ? <Image unoptimized src={src} alt="" fill sizes={large ? "(max-width: 640px) 100vw, 600px" : "44px"} className="object-cover" /> :
        <span aria-hidden="true" className={large ? "text-5xl text-muted-foreground" : "text-lg text-muted-foreground"}>♫</span>}
    </div>
  );
}

export function MusicPlayerCard({ artwork, children }: {
  artwork?: string;
  children?: ReactNode;
}) {
  return (
    <section data-slot="music-player-card" className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <Artwork src={artwork} large />
      <div className="space-y-3 p-3">{children}</div>
    </section>
  );
}

export function MusicPlaylistCard({ url, provider, expanded, onToggle, children }: {
  url?: string;
  provider?: string;
  expanded: boolean;
  onToggle: () => void;
  children?: ReactNode;
}) {
  return (
    <section data-slot="music-playlist-card" className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center gap-3 p-3">
        <Artwork />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">Playlist</h3>
          <p className="text-xs text-muted-foreground">{provider ?? "No playlist shared yet"}</p>
        </div>
        {url && <>
          <button type="button" aria-expanded={expanded} onClick={onToggle} className="shrink-0 rounded-full border px-3 py-1.5 text-xs hover:bg-muted">
            {expanded ? "Close playlist" : "Open playlist"}
          </button>
          <a href={url} target="_blank" rel="noreferrer" aria-label={`Open playlist in ${provider}`} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-muted">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </>}
      </div>
      {expanded && children && <div className="border-t p-2">{children}</div>}
    </section>
  );
}

export function NowPlayingBar({ artwork, title, artist, label, url, expanded, onToggle }: {
  artwork?: string;
  title: string;
  artist?: string;
  label: string;
  url: string;
  expanded: boolean;
  onToggle?: () => void;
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
      {onToggle && (
        <button type="button" aria-expanded={expanded} onClick={onToggle} className="flex shrink-0 items-center gap-1.5 rounded-full bg-foreground px-3 py-2 text-xs text-background">
          {!expanded && <Play aria-hidden="true" className="size-3" />}
          {expanded ? "Close player" : "Open player"}
        </button>
      )}
    </div>
  );
}
