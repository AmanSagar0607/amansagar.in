"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { agentAction } from "@/lib/agent-action";
import { Button } from "@/components/ui/button";
import { revealTheme } from "@/lib/theme-reveal";

type ThemeToggleProps = {
  className?: string;
  hideIcon?: boolean;
};
export function ThemeToggle({
  className = "",
  hideIcon = false,
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "d" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      event.preventDefault();
      revealTheme(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"));
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resolvedTheme, setTheme]);

  const isDark = resolvedTheme === "dark";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(event) => revealTheme(() => setTheme(isDark ? "light" : "dark"), event.currentTarget)}
          className={cn(
            "border-border text-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring inline-flex items-center justify-center rounded-full border bg-transparent transition-colors focus-visible:ring-2 focus-visible:outline-none",
            className,
          )}
          aria-pressed={resolvedTheme === undefined ? undefined : isDark}
          data-state={resolvedTheme}
          {...agentAction("toggle-theme", "Toggle theme", { nextTheme: isDark ? "light" : "dark" })}
        >
          {!hideIcon && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <g className="dark:hidden">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
              </g>
              <path className="hidden dark:block" d="M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z" />
            </svg>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={10} showArrow={false} className="dock-tip">
        {isDark ? "Light" : "Dark"}
      </TooltipContent>
    </Tooltip>
  );
}
