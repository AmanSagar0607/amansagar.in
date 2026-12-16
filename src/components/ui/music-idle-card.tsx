export function MusicIdleCard({ provider = "Music", compact = false }: { provider?: string; compact?: boolean }) {
  return (
    <span data-slot="music-idle-card" role={compact ? undefined : "status"}
      className={`relative isolate block w-full overflow-hidden bg-[#282828] text-left text-white ${compact ? "min-h-32 p-2.5" : "mx-auto min-h-[156px] max-w-[356px] rounded-xl p-4"}`}>
      <span className={`relative z-10 block font-medium tracking-wide text-neutral-400 uppercase ${compact ? "text-[9px]" : "text-sm"}`}>{provider}</span>
      <span className={`relative z-10 mt-1 block font-bold tracking-tight ${compact ? "text-sm" : "text-2xl"}`}>Nothing playing</span>
      <span className={`relative z-10 block text-neutral-300 ${compact ? "text-xs" : "text-lg"}`}>right now</span>
      <span aria-hidden="true" className={`absolute grid aspect-square place-items-center rounded-full border-4 border-[#ff8097] bg-[repeating-radial-gradient(circle,#ff3060_0_6px,#dd174b_7px_8px)] shadow-[-7px_5px_0_#a70e35,inset_0_0_0_2px_#ff4d75] ${compact ? "-right-8 -bottom-13 w-28" : "-right-[22%] -bottom-[86px] w-[63%]"}`}>
        <span className="absolute top-[4%] left-1/2 h-[9%] w-[3%] -translate-x-1/2 rounded-full bg-rose-200" />
        <span className="grid size-[40%] place-items-center rounded-full bg-yellow-400 font-mono font-bold text-amber-950">
          {!compact && <span className="absolute top-[33%] text-[9px] tracking-widest">SIDE A</span>}
          <span className="size-[15%] rounded-full bg-amber-900" />
        </span>
      </span>
    </span>
  );
}
