"use client";

import { aiOrbPalettes, defaultAIOrbPalette, type AIOrbPalette } from "@/components/ai-orb";

const palettes = Object.keys(aiOrbPalettes) as AIOrbPalette[];

export function OrbPalettePicker({ value, onChange }: {
  value: AIOrbPalette;
  onChange: (palette: AIOrbPalette) => void;
}) {
  return (
    <div className="grid justify-items-center gap-1">
      <div role="group" aria-label="Orb palette" className="flex flex-wrap justify-center gap-1">
        {palettes.map((id) => {
          const { label, hue, saturation, brightness } = aiOrbPalettes[id];
          const name = id === defaultAIOrbPalette ? `${label} (default)` : label;
          return (
            <button
              key={id}
              type="button"
              aria-label={name}
              title={name}
              aria-pressed={value === id}
              onClick={() => onChange(id)}
              className="grid size-8 cursor-pointer place-items-center rounded-full border border-border focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-foreground aria-pressed:bg-muted"
            >
              <span aria-hidden="true" className="size-3.5 rounded-full border" style={{ backgroundColor: `hsl(${hue} ${saturation}% ${55 + brightness}%)` }} />
            </button>
          );
        })}
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {aiOrbPalettes[value].label}{value === defaultAIOrbPalette ? " · Default" : ""}
      </p>
    </div>
  );
}
