export function MusicIdleCard({ provider = "Music", compact = false }: { provider?: string; compact?: boolean }) {
  return (
    <span data-slot="music-idle-card" role={compact ? undefined : "status"}
      className={`relative isolate block w-full overflow-hidden bg-linear-to-br from-white/60 to-slate-400/15 text-left text-foreground shadow-[inset_0_1px_1px_#ffffff66] backdrop-blur-xl dark:from-slate-500/25 dark:to-slate-900/20 ${compact ? "min-h-32 p-2.5" : "mx-auto min-h-[156px] max-w-[356px] rounded-xl p-4"}`}>
      <span className={`relative z-10 block font-medium tracking-wide text-muted-foreground uppercase ${compact ? "text-[9px]" : "text-sm"}`}>{provider}</span>
      <span className={`relative z-10 mt-1 block font-bold tracking-tight ${compact ? "text-sm" : "text-2xl"}`}>Nothing playing</span>
      <span className={`relative z-10 block text-muted-foreground ${compact ? "text-xs" : "text-lg"}`}>right now</span>
      <span aria-hidden="true" className={`absolute grid aspect-square place-items-center rounded-full border border-white/50 bg-[repeating-radial-gradient(circle,transparent_0_3px,#ffffff24_4px),conic-gradient(#252831,#939ba6,#282b33,#14171d,#7d8795,#252831)] shadow-lg ${compact ? "-right-8 -bottom-13 w-28" : "-right-[22%] -bottom-[86px] w-[63%]"}`}>
        <span className="absolute top-[4%] left-1/2 h-[9%] w-[3%] -translate-x-1/2 rounded-full bg-white/80" />
        <span className="grid size-[40%] place-items-center rounded-full bg-slate-200 font-mono font-bold text-slate-800">
          {!compact && <span className="absolute top-[33%] text-[9px] tracking-widest">SIDE A</span>}
          <span className="size-[15%] rounded-full bg-slate-800" />
        </span>
      </span>
    </span>
  );
}
