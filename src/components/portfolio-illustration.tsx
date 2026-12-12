import { cn } from "@/lib/utils";
import {
  AppWindow, Award, BookOpen, Code, FileText, Focus, GitBranch, LayoutGrid,
  Mail, MessageCircle, NotebookPen, Quote, Route, Send, SlidersHorizontal,
  Sparkles, Target, Trophy, UserRound, Zap,
} from "@/components/icons";
import { CircleCheckIcon } from "@thesvg/ui-react/circle-check";
import { CompassIcon } from "@thesvg/ui-react/compass";
import { LayersIcon } from "@thesvg/ui-react/layers";

const motifs = {
  projects: [LayersIcon, Code, GitBranch],
  blog: [FileText, NotebookPen, Quote],
  apps: [AppWindow, LayersIcon, Zap],
  components: [LayoutGrid, SlidersHorizontal, Sparkles],
  about: [UserRound, Focus, CompassIcon],
  contact: [Mail, MessageCircle, Send],
  journey: [Route, Target, BookOpen],
  achievements: [Award, Trophy, CircleCheckIcon],
  page: [FileText, LayoutGrid, BookOpen],
} as const;

export type IllustrationVariant = keyof typeof motifs;

type PortfolioIllustrationProps = {
  placement?: "accent" | "cover" | "header";
  variant?: IllustrationVariant;
  className?: string;
};

/** Decorative warm-gray grid and layered geometric marks. */
export function PortfolioIllustration({
  placement = "accent",
  variant,
  className,
}: PortfolioIllustrationProps) {
  const cover = placement === "cover";
  const header = placement === "header";
  const tile = cn(
    "absolute grid aspect-square place-items-center rounded-lg border border-current/25 bg-stone-100/90 dark:bg-stone-900/90",
    header ? "w-[24%]" : "w-[29%]",
  );
  const tilePositions = ["bottom-[15%] left-[8%]", "left-[36%] top-[28%]", "right-[8%] top-[10%]"];

  return (
    <div
      aria-hidden="true"
      data-illustration={variant ?? "geometric"}
      className={cn(
        "pointer-events-none overflow-hidden text-stone-500 dark:text-stone-400",
        cover
          ? "absolute inset-0 grid place-items-center bg-stone-100 dark:bg-stone-900"
          : header
            ? "absolute inset-y-0 right-0 -z-10 grid w-[42%] place-items-center opacity-20 [mask-image:linear-gradient(to_right,transparent,black_60%)] sm:relative sm:inset-auto sm:z-auto sm:w-full sm:px-3 sm:py-2 sm:opacity-55 sm:[mask-image:none] dark:sm:opacity-45"
            : "absolute inset-y-0 right-0 grid w-[55%] max-w-sm place-items-center opacity-45 [mask-image:linear-gradient(to_right,transparent,black_55%)] sm:opacity-75",
        className,
      )}
    >
      <div className={cn(
        "absolute inset-0 bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-size-[18px_18px] bg-center [mask-image:radial-gradient(ellipse,black_25%,transparent_78%)]",
        header ? "opacity-15 sm:inset-x-5" : "opacity-20",
      )} />
      <div className={cn("relative aspect-[3/2] w-full", cover ? "max-w-xs" : header ? "max-w-48" : "max-w-68")}>
        {variant ? motifs[variant].map((Icon, index) => (
          <span key={tilePositions[index]} className={cn(tile, tilePositions[index])}>
            <Icon className={header ? "size-[42%] opacity-75" : "size-1/2 opacity-85"} />
          </span>
        )) : <>
          <span className={cn(tile, tilePositions[0])}>
            {[0, 1, 2].map((layer) => (
              <span
                key={layer}
                className="absolute size-[33%] rotate-45 rounded-[2px] border border-current/45 bg-stone-200/75 dark:bg-stone-700/65"
                style={{ top: `${24 + layer * 9}%` }}
              />
            ))}
          </span>
          <span className={cn(tile, tilePositions[1])}>
            <span className="grid size-[52%] grid-cols-2 gap-px rotate-45">
              <span className="rounded-sm bg-current/30" />
              <span className="rounded-sm border border-current/45" />
              <span className="rounded-sm border border-current/45" />
              <span className="rounded-sm bg-current/30" />
            </span>
          </span>
          <span className={cn(tile, tilePositions[2])}>
            <span className="relative size-[58%]">
              <span className="absolute inset-x-[22%] top-0 aspect-square rounded-full border border-current/45 bg-current/10" />
              <span className="absolute bottom-0 left-0 size-[61%] rounded-full border border-current/45 bg-current/10" />
              <span className="absolute right-0 bottom-0 size-[61%] rounded-full border border-current/45 bg-current/10" />
            </span>
          </span>
        </>}
      </div>
    </div>
  );
}
