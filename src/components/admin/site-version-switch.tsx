"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { SiteDesign } from "@/lib/site-design";

const versions: { design: SiteDesign; name: string; text: string }[] = [
  { design: "studio", name: "Version 2 · Studio", text: "Work wall, margin sketches and the Design & Product Engineer introduction." },
  { design: "classic", name: "Version 1 · Classic", text: "The previous site: centre column with floating widgets." },
];

/** Switches the public site between released designs right away, without the settings form's Save button. */
export function SiteVersionSwitch({ live, disabled, onSwitch }: { live: SiteDesign; disabled: boolean; onSwitch: (design: SiteDesign) => Promise<void> }) {
  const [pending, setPending] = useState<SiteDesign | null>(null);
  async function choose(design: SiteDesign) {
    setPending(design);
    try { await onSwitch(design); } finally { setPending(null); }
  }
  return (
    <section aria-labelledby="site-version-title" className="bg-card max-w-6xl rounded-xl border p-4">
      <h2 id="site-version-title" className="text-sm font-semibold">Site version</h2>
      <p className="text-muted-foreground mt-1 text-sm">Switching changes the public site right away. Your content stays the same, and you can switch back at any time.</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {versions.map(({ design, name, text }) => (
          <li key={design} className={`flex flex-col gap-3 rounded-lg border p-3 ${design === live ? "border-foreground/40" : ""}`}>
            <div className="flex-1">
              <h3 className="text-sm font-medium">{name}</h3>
              <p className="text-muted-foreground mt-0.5 text-xs leading-5">{text}</p>
            </div>
            {design === live
              ? <p className="flex min-h-9 items-center gap-2 text-sm font-medium"><span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />Live now</p>
              : <Button type="button" variant="outline" className="self-start" disabled={disabled || pending !== null} onClick={() => void choose(design)}>
                  {pending === design ? "Switching…" : `Switch to version ${design === "studio" ? 2 : 1}`}
                </Button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
