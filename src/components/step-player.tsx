"use client";

import { Pause, Play } from "@/components/icons";
import { cn } from "@/lib/utils";

type StepPlayerProps = {
  steps: { id: string; label: string }[];
  activeIndex: number;
  onSelect: (index: number) => void;
  label?: string;
  autoplay?: {
    duration: number;
    running: boolean;
    paused: boolean;
    onComplete: () => void;
    onToggle: () => void;
  };
};

export function StepPlayer({
  steps,
  activeIndex,
  onSelect,
  label = "Steps",
  autoplay,
}: StepPlayerProps) {
  if (steps.length < 2) return null;

  return (
    <div data-slot="step-player" role="group" aria-label={label} className="flex min-w-0 items-center justify-center gap-2">
      {autoplay && (
        <style>{`
          @keyframes step-player-progress {
            from { transform: scaleX(0); }
            to { transform: scaleX(1); }
          }
        `}</style>
      )}
      <div data-slot="step-player-track" className="flex min-w-0 items-center rounded-full border border-border/70 bg-muted/70 px-1.5">
        {steps.map((step, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={step.id}
              type="button"
              aria-label={`Show ${step.label}`}
              aria-current={active ? "step" : undefined}
              onClick={() => onSelect(index)}
              className={cn(
                "grid h-9 min-w-3 cursor-pointer place-items-center rounded-full px-1 focus-visible:outline-2 focus-visible:-outline-offset-2",
                active ? "w-10" : "w-4",
              )}
            >
              {active ? (
                <span aria-hidden="true" className="block h-1.5 w-full overflow-hidden rounded-full bg-muted-foreground/30">
                  {autoplay ? (
                    <span
                      key={autoplay.duration}
                      className="block h-full origin-left rounded-full bg-foreground motion-reduce:hidden"
                      style={{
                        animation: `step-player-progress ${autoplay.duration}ms linear both`,
                        animationPlayState: autoplay.running ? "running" : "paused",
                      }}
                      onAnimationEnd={autoplay.onComplete}
                    />
                  ) : <span className="block size-full rounded-full bg-foreground" />}
                </span>
              ) : (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/65" />
              )}
            </button>
          );
        })}
      </div>
      {autoplay && (
        <button
          type="button"
          data-slot="step-player-playback"
          aria-label={autoplay.paused ? "Resume autoplay" : "Pause autoplay"}
          onClick={autoplay.onToggle}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border/70 bg-muted/70 text-muted-foreground hover:text-foreground focus-visible:outline-2"
        >
          {autoplay.paused
            ? <Play aria-hidden="true" className="size-3.5" />
            : <Pause aria-hidden="true" className="size-3.5" />}
        </button>
      )}
    </div>
  );
}
