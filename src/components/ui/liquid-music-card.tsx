"use client";

import Image from "next/image";
import { LiquiBackdrop, LiquiGlass } from "@liqui-design/glass";
import { ArrowUpRight, Play } from "@/components/icons";
import { MusicCover } from "@/components/ui/music-window";

export function LiquidMusicCard({ artwork, title, artist, provider, url, loading = false, listening = true }: {
  artwork?: string; title: string; artist?: string; provider?: string; url: string; loading?: boolean; listening?: boolean;
}) {
  return <LiquiBackdrop className="liquid-music-stage" backdrop={<div className="liquid-music-wallpaper" aria-hidden="true">
    {artwork && <Image src={artwork} alt="" unoptimized fill sizes="600px" className="object-cover" />}
  </div>}>
    <LiquiGlass material="auto" radius={32} frost={0.18} blur={3} bezel={18} refraction={55}
      edgeShade={0.08} contentClassName="liquid-music-content">
      <div className="flex items-center gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl shadow-lg sm:size-20">
          <MusicCover src={artwork} sizes="80px" loading={loading} fallback={<span className="grid size-full place-items-center bg-white/10 text-3xl">♫</span>} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-widest text-white/70">{listening ? "Listening now" : "Pinned pick"} · {provider ?? "Music"}</p>
          <h3 className="mt-1 text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{title}</h3>
          {artist && <p className="mt-1 text-sm text-white/80">{artist}</p>}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <span className="flex items-end gap-1" aria-label="Listening activity"><i /><i /><i /><i /><i /></span>
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 text-sm font-medium hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4">
          <Play aria-hidden="true" className="size-4" /> Open in {provider ?? "music app"}<ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </LiquiGlass>
  </LiquiBackdrop>;
}
