import { cn } from "@/lib/utils";

type PortfolioIllustrationProps = {
  placement?: "accent" | "cover";
  className?: string;
};

/** Decorative warm-gray grid and layered geometric marks. */
export function PortfolioIllustration({
  placement = "accent",
  className,
}: PortfolioIllustrationProps) {
  const cover = placement === "cover";
  const tile = "absolute grid aspect-square w-[29%] place-items-center rounded-lg border border-current/25 bg-stone-100/90 dark:bg-stone-900/90";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none overflow-hidden text-stone-500 dark:text-stone-400",
        cover
          ? "absolute inset-0 grid place-items-center bg-stone-100 dark:bg-stone-900"
          : "absolute inset-y-0 right-0 grid w-[55%] max-w-sm place-items-center opacity-45 [mask-image:linear-gradient(to_right,transparent,black_55%)] sm:opacity-75",
        className,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-size-[18px_18px] bg-center opacity-20 [mask-image:radial-gradient(ellipse,black_25%,transparent_78%)]" />
      <div className={cn("relative aspect-[3/2] w-full", cover ? "max-w-xs" : "max-w-68")}>
        <span className={cn(tile, "bottom-[15%] left-[8%]")}>
          {[0, 1, 2].map((layer) => (
            <span
              key={layer}
              className="absolute size-[33%] rotate-45 rounded-[2px] border border-current/45 bg-stone-200/75 dark:bg-stone-700/65"
              style={{ top: `${24 + layer * 9}%` }}
            />
          ))}
        </span>
        <span className={cn(tile, "left-[36%] top-[28%]")}>
          <span className="grid size-[52%] grid-cols-2 gap-px rotate-45">
            <span className="rounded-sm bg-current/30" />
            <span className="rounded-sm border border-current/45" />
            <span className="rounded-sm border border-current/45" />
            <span className="rounded-sm bg-current/30" />
          </span>
        </span>
        <span className={cn(tile, "right-[8%] top-[10%]")}>
          <span className="relative size-[58%]">
            <span className="absolute inset-x-[22%] top-0 aspect-square rounded-full border border-current/45 bg-current/10" />
            <span className="absolute bottom-0 left-0 size-[61%] rounded-full border border-current/45 bg-current/10" />
            <span className="absolute right-0 bottom-0 size-[61%] rounded-full border border-current/45 bg-current/10" />
          </span>
        </span>
      </div>
    </div>
  );
}
