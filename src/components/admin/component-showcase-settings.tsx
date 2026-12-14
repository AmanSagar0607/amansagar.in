"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "@/components/icons";
import { BadgePill } from "@/components/navbar/new-badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  componentBadgeLabelLimit,
  componentBadgeLimit,
  componentBadgeStyles,
  componentOrder,
  componentTitles,
  defaultComponentBadge,
  type ComponentBadge,
  type ComponentBadgeStyle,
  type ComponentShowcaseSettings,
  type ShowcaseComponentId,
  type ShowcaseView,
} from "@/lib/component-showcase";

const selectClass = "h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2";
const badgeStyleLabels: Record<ComponentBadgeStyle, string> = { subtle: "Subtle", outline: "Outline", solid: "Solid" };

export function ComponentShowcaseManager({ value, onChange }: {
  value?: ComponentShowcaseSettings;
  onChange: (settings: ComponentShowcaseSettings) => void;
}) {
  const [view, setView] = useState<ShowcaseView>("list");
  const [newBadge, setNewBadge] = useState("");
  const settings: ComponentShowcaseSettings = value ?? { hidden: [], list: [], grid: [] };
  const order = componentOrder(view, settings);
  const hidden = new Set(settings.hidden);
  const customBadges = settings.badges ?? [];
  const badges = [defaultComponentBadge, ...customBadges];
  const canAdd = Boolean(newBadge.trim()) && customBadges.length < componentBadgeLimit;

  function move(index: number, offset: number) {
    const next = [...order];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ ...settings, [view]: next });
  }

  function addBadge() {
    if (!canAdd) return;
    onChange({
      ...settings,
      badges: [...customBadges, { id: `badge-${crypto.randomUUID()}`, label: newBadge.trim(), style: "subtle" }],
    });
    setNewBadge("");
  }

  function updateBadge(id: string, changes: Partial<Pick<ComponentBadge, "label" | "style">>) {
    onChange({ ...settings, badges: customBadges.map((badge) => badge.id === id ? { ...badge, ...changes } : badge) });
  }

  function removeBadge(id: string) {
    const componentBadges = { ...settings.componentBadges };
    for (const component of Object.keys(componentTitles) as ShowcaseComponentId[]) {
      if (componentBadges[component] === id) delete componentBadges[component];
    }
    onChange({ ...settings, badges: customBadges.filter((badge) => badge.id !== id), componentBadges });
  }

  function assignBadge(component: ShowcaseComponentId, badgeId: string) {
    const componentBadges = { ...settings.componentBadges };
    if (badgeId) componentBadges[component] = badgeId;
    else delete componentBadges[component];
    onChange({ ...settings, componentBadges });
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Components gallery</legend>
      <p className="text-sm text-muted-foreground">Visibility and badges apply to both views. Order each view separately with the arrows, then save settings.</p>
      <details className="rounded-lg border">
        <summary className="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2">Manage badges</summary>
        <div className="space-y-3 border-t px-3 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <BadgePill label={defaultComponentBadge.label} style={defaultComponentBadge.style} />
            <span className="text-xs text-muted-foreground">Built in and ready to assign</span>
          </div>
          {customBadges.length > 0 && (
            <ul className="divide-y rounded-md border" aria-label="Custom badges">
              {customBadges.map((badge, index) => (
                <li key={badge.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-2 px-2 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_auto_auto] sm:items-center">
                  <Input
                    aria-label={`Badge ${index + 1} label`}
                    maxLength={componentBadgeLabelLimit}
                    required
                    value={badge.label}
                    onChange={(event) => updateBadge(badge.id, { label: event.currentTarget.value })}
                    onInvalid={(event) => { event.currentTarget.closest("details")?.setAttribute("open", ""); }}
                    className="h-9"
                  />
                  <select
                    aria-label={`Badge ${index + 1} style`}
                    className={selectClass}
                    value={badge.style}
                    onChange={(event) => updateBadge(badge.id, { style: event.currentTarget.value as ComponentBadgeStyle })}
                  >
                    {componentBadgeStyles.map((style) => <option key={style} value={style}>{badgeStyleLabels[style]}</option>)}
                  </select>
                  <div className="min-w-0 self-center">
                    {badge.label.trim() && <BadgePill label={badge.label.trim()} style={badge.style} />}
                  </div>
                  <Button type="button" size="sm" variant="ghost" aria-label={`Remove badge ${badge.label || index + 1}`} onClick={() => removeBadge(badge.id)}>Remove</Button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label="New badge label"
              placeholder="Badge label"
              value={newBadge}
              maxLength={componentBadgeLabelLimit}
              disabled={customBadges.length >= componentBadgeLimit}
              onChange={(event) => setNewBadge(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                addBadge();
              }}
              className="h-9 min-w-0 flex-1 basis-40"
            />
            <Button type="button" size="sm" variant="outline" disabled={!canAdd} onClick={addBadge}>Add badge</Button>
          </div>
          {customBadges.length >= componentBadgeLimit && <p className="text-xs text-muted-foreground">You can create up to {componentBadgeLimit} custom badges.</p>}
        </div>
      </details>
      <div role="group" aria-label="Choose which order to edit" className="inline-flex flex-wrap gap-1 rounded-lg border p-1">
        <Button type="button" size="sm" variant={view === "list" ? "secondary" : "ghost"} aria-pressed={view === "list"} onClick={() => setView("list")}>List order</Button>
        <Button type="button" size="sm" variant={view === "grid" ? "secondary" : "ghost"} aria-pressed={view === "grid"} onClick={() => setView("grid")}>Showcase order</Button>
      </div>
      <ol aria-label={view === "list" ? "List order" : "Showcase order"} className="divide-y overflow-hidden rounded-lg border">
        {order.map((id, index) => {
          const title = componentTitles[id];
          return (
            <li key={id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-3 py-1.5 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
              <label className="flex min-h-10 min-w-0 items-center gap-2 text-sm">
                <Checkbox checked={!hidden.has(id)} aria-label={`Show ${title}`} onCheckedChange={(shown) => {
                  const next = new Set(settings.hidden);
                  if (shown === true) next.delete(id);
                  else next.add(id);
                  onChange({ ...settings, hidden: [...next] });
                }} />
                <span className={hidden.has(id) ? "text-muted-foreground" : undefined}>{title}</span>
              </label>
              <select
                aria-label={`Badge for ${title}`}
                className={`${selectClass} col-span-2 row-start-2 mb-1 sm:col-span-1 sm:row-auto sm:mb-0`}
                value={settings.componentBadges?.[id] ?? ""}
                onChange={(event) => assignBadge(id, event.currentTarget.value)}
              >
                <option value="">No badge</option>
                {badges.map((badge) => <option key={badge.id} value={badge.id}>{badge.label || "Untitled badge"}</option>)}
              </select>
              <div className="col-start-2 row-start-1 flex shrink-0 gap-1 sm:col-auto sm:row-auto">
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
