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
      setTheme(resolvedTheme === "dark" ? "light" : "dark");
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
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className={cn(
            "border-border text-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring inline-flex items-center justify-center rounded-full border bg-transparent transition-colors focus-visible:ring-2 focus-visible:outline-none",
            className,
          )}
          aria-pressed={resolvedTheme === undefined ? undefined : isDark}
          data-state={resolvedTheme}
          {...agentAction("toggle-theme", "Toggle theme", { nextTheme: isDark ? "light" : "dark" })}
        >
          {!hideIcon && (
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              className="size-4"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="6.25" />
              <path d="M8 1.75v12.5m0-8 3-3m-3 6.5 5.2-5.2M8 13.25 14.2 7" />
            </svg>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        sideOffset={12}
        className="bg-foreground text-background rounded-2xl px-3 py-2 shadow-none [&>svg]:hidden"
      >
        <div className="flex items-center gap-3 text-sm font-medium">
          <span>Toggle Mode</span>
          <span className="border-background/15 bg-background/12 text-background inline-flex h-7 min-w-7 items-center justify-center rounded-xl border px-2 text-xs font-semibold">
            D
          </span>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
