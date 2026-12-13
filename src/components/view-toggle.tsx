"use client";

import { LayoutGrid, List } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";

export function ViewToggle({ value, onChange, label, gridLabel = "Grid view", shortcuts = false }: {
  value: ViewMode;
  onChange: (view: ViewMode) => void;
  label: string;
  gridLabel?: string;
  shortcuts?: boolean;
}) {
  const options = [
    { value: "grid", label: gridLabel, icon: LayoutGrid, shortcut: "G" },
    { value: "list", label: "List view", icon: List, shortcut: "L" },
  ] as const;

  return (
    <div role="group" aria-label={label} className="view-toggle-group">
      {options.map(({ value: option, label: name, icon: Icon, shortcut }) => (
        <Tooltip key={option}>
          <TooltipTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label={name} aria-pressed={value === option}
              onClick={() => onChange(option)} className={cn("view-toggle-button", value === option && "is-active")}>
              <Icon aria-hidden="true" className="size-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={12} className="bg-foreground text-background rounded-2xl px-3 py-2 shadow-none [&>svg]:hidden">
            <div className="flex items-center gap-3 text-sm font-medium">
              <span>{name}</span>
              {shortcuts && <kbd className="border-background/15 bg-background/12 text-background inline-flex h-7 min-w-7 items-center justify-center rounded-xl border px-2 text-xs font-semibold">{shortcut}</kbd>}
            </div>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
