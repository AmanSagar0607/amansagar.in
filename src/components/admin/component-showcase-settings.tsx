"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { componentOrder, componentTitles, type ComponentShowcaseSettings, type ShowcaseView } from "@/lib/component-showcase";

export function ComponentShowcaseManager({ value, onChange }: {
  value?: ComponentShowcaseSettings;
  onChange: (settings: ComponentShowcaseSettings) => void;
}) {
  const [view, setView] = useState<ShowcaseView>("list");
  const settings = value ?? { hidden: [], list: [], grid: [] };
  const order = componentOrder(view, settings);
  const hidden = new Set(settings.hidden);

  function move(index: number, offset: number) {
    const next = [...order];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ ...settings, [view]: next });
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Components gallery</legend>
      <p className="text-sm text-muted-foreground">Visibility applies to both views. Use the arrows to set the order for each view, then save settings.</p>
      <div role="group" aria-label="Choose which order to edit" className="inline-flex flex-wrap gap-1 rounded-lg border p-1">
        <Button type="button" size="sm" variant={view === "list" ? "secondary" : "ghost"} aria-pressed={view === "list"} onClick={() => setView("list")}>List order</Button>
        <Button type="button" size="sm" variant={view === "grid" ? "secondary" : "ghost"} aria-pressed={view === "grid"} onClick={() => setView("grid")}>Showcase order</Button>
      </div>
      <ol aria-label={view === "list" ? "List order" : "Showcase order"} className="divide-y overflow-hidden rounded-lg border">
        {order.map((id, index) => {
          const title = componentTitles[id];
          return (
            <li key={id} className="flex items-center justify-between gap-2 px-3 py-1.5">
              <label className="flex min-h-10 min-w-0 items-center gap-2 text-sm">
                <Checkbox checked={!hidden.has(id)} aria-label={`Show ${title}`} onCheckedChange={(shown) => {
                  const next = new Set(settings.hidden);
                  if (shown === true) next.delete(id);
                  else next.add(id);
                  onChange({ ...settings, hidden: [...next] });
                }} />
                <span className={hidden.has(id) ? "text-muted-foreground" : undefined}>{title}</span>
              </label>
              <div className="flex shrink-0 gap-1">
                <Button type="button" variant="ghost" size="icon" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" className="size-4" /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Move ${title} down`} disabled={index === order.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" className="size-4" /></Button>
              </div>
            </li>
          );
        })}
      </ol>
    </fieldset>
  );
}
