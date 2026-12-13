"use client";

import { Pause, Play } from "@/components/icons";

type AnimationControlsProps = {
  label: string;
  onReplay?: () => void;
  playback?: {
    paused: boolean;
    onToggle: () => void;
  };
};

const buttonClass = "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2";

export function AnimationControls({ label, onReplay, playback }: AnimationControlsProps) {
  const PlaybackIcon = playback?.paused ? Play : Pause;
  const playbackLabel = playback?.paused ? "Resume" : "Pause";

  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border/70 bg-muted/70 p-0.5">
      {onReplay && (
        <button type="button" onClick={onReplay} aria-label="Replay" title="Replay" className={buttonClass}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
            <path d="M20 4v5h-5m5 0a8 8 0 1 0 .4 5" />
          </svg>
        </button>
      )}
      {playback && (
        <button type="button" onClick={playback.onToggle} aria-label={playbackLabel} title={playbackLabel} className={buttonClass}>
          <PlaybackIcon aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}
