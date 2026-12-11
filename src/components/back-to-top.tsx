"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <div className="flex justify-end px-4 py-5">
      <button
        type="button"
        aria-label="Back to top"
        className="text-muted-foreground hover:text-foreground hover:bg-accent flex size-8 items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
        onClick={() => window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        })}
      >
        <ArrowUp className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
