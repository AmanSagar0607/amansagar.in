"use client";

import Image from "next/image";
import { Portrait } from "@/components/pixel-aman";
import { Home } from "@/components/icons";
import { Snowfall } from "@/components/ui/snowfall";
import { FairyLights, MenuSnow, PixelSantaCap, SantaCap } from "@/components/winter/decorations";
import { winterDecorations, winterPresets, winterRanges, type WinterTheme } from "@/lib/winter-theme";

const sliders = [
  { key: "speed", label: "Fall speed", unit: "%", low: "Slow", high: "Fast" },
  { key: "amount", label: "Amount of snow", unit: "%", low: "Light", high: "Heavy" },
  { key: "size", label: "Flake size", unit: "%", low: "Small", high: "Large" },
  { key: "wind", label: "Wind", unit: "", low: "Blows left", high: "Blows right" },
] as const;

const decorations = [
  { key: "photoCap", label: "Santa cap on profile photo" },
  { key: "characterCap", label: "Santa cap on pixel character" },
  { key: "homeCap", label: "Santa cap on the menu’s home icon" },
  { key: "lights", label: "Fairy lights across the top of the page" },
  { key: "menuSnow", label: "Snow resting on the menu bar" },
] as const;

export function WinterSettings({ value, avatarSrc, onChange }: {
  value: WinterTheme;
  avatarSrc: string;
  onChange: (value: WinterTheme) => void;
}) {
  const update = (patch: Partial<WinterTheme>) => onChange({ ...value, ...patch });
  const off = value.schedule === "off";

  return (
    <div className="space-y-6">
      <label className="block text-sm font-medium">
        When to show it
        <select className="mt-1 block w-full rounded-md border bg-background p-2" value={value.schedule}
          onChange={(event) => update({ schedule: event.target.value as WinterTheme["schedule"] })}>
          <option value="winter">Every winter (December to February)</option>
          <option value="always">Always on</option>
          <option value="off">Off</option>
        </select>
      </label>

      <div>
        <h3 className="mb-2 text-sm font-medium">Preview</h3>
        <div data-winter={off ? "" : winterDecorations(value)} aria-hidden="true"
          className="relative isolate h-60 overflow-hidden rounded-xl border bg-background">
          {!off && value.snow && <Snowfall contained speed={value.speed} amount={value.amount} size={value.size} wind={value.wind} />}
          <FairyLights strands={8} />
          <div className="relative flex h-full flex-col items-center justify-between pt-12 pb-6">
            <div className="relative flex h-11 items-center gap-4 rounded-full border bg-muted px-5">
              <MenuSnow />
              <span className="winter-home-anchor"><Home className="size-5" /><SantaCap className="winter-home" /></span>
              {[0, 1, 2].map((item) => <span key={item} className="size-4 rounded bg-foreground/15" />)}
            </div>
            <div className="flex items-end gap-6">
              <span className="relative block size-20 rounded-full border-4 border-background bg-muted">
                <Image src={avatarSrc} alt="" fill unoptimized sizes="80px" className="rounded-full object-cover grayscale" />
                <SantaCap className="winter-photo" />
              </span>
              <svg width="72" height="72" viewBox="0 0 48 48" overflow="visible" shapeRendering="crispEdges" fill="#15141b">
                <g transform="translate(0 14)"><Portrait powered={false} /><PixelSantaCap /></g>
              </svg>
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {off ? "The winter theme is off, so visitors see the normal site." : "Changes appear here right away. Save settings to update the site. Snow stays off for visitors who use reduced motion or data saver."}
        </p>
      </div>

      <fieldset disabled={off} className="space-y-6 disabled:opacity-50">
        <div>
          <h3 className="mb-2 text-sm font-medium">Ready-made looks</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {winterPresets.map(({ name, description, values }) => {
              const selected = Object.entries(values).every(([key, setting]) => value[key as keyof WinterTheme] === setting);
              return (
                <button key={name} type="button" aria-pressed={selected} onClick={() => update(values)}
                  className="rounded-lg border px-3 py-3 text-left text-sm enabled:hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-foreground aria-pressed:bg-muted">
                  <span className="block font-medium">{name}</span>
                  <span className="block text-xs text-muted-foreground">{description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={value.snow} onChange={(event) => update({ snow: event.target.checked })} />
            Falling snow
          </label>
          {value.snow && (
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {sliders.map(({ key, label, unit, low, high }) => (
                <div key={key}>
                  <div className="flex justify-between text-sm">
                    <label htmlFor={`winter-${key}`} className="font-medium">{label}</label>
                    <span className="text-muted-foreground tabular-nums">{value[key]}{unit}</span>
                  </div>
                  <input id={`winter-${key}`} type="range" step={5} {...winterRanges[key]} value={value[key]}
                    onChange={(event) => update({ [key]: Number(event.target.value) })}
                    className="mt-2 block w-full cursor-pointer accent-foreground" />
                  <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground"><span>{low}</span><span>{high}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-medium">Decorations</h3>
          {decorations.map(({ key, label }) => (
            <label key={key} className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={value[key]} onChange={(event) => update({ [key]: event.target.checked })} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
