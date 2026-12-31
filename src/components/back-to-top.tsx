"use client";

import { ArrowUp } from "@/components/icons";
import { agentAction } from "@/lib/agent-action";
import { useEffect, useRef, useState } from "react";

export function BackToTop() {
  const marker = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = marker.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && window.scrollY > 0);
    }, { rootMargin: "150px 0px", threshold: 0 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={marker} className="h-px shrink-0" aria-hidden="true" />
      {visible && <button
        type="button"
        {...agentAction("scroll-to", "Back to top", { top: 0 })}
        className="group bg-background/70 text-muted-foreground hover:text-foreground border-border/60 fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 xl:right-8 xl:bottom-8"
        onClick={() => window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        })}
      >
        <ArrowUp className="size-3.5 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none" aria-hidden="true" />
      </button>}
    </>
  );
}
