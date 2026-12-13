"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Code, LayoutGrid } from "@/components/icons";
import { cn } from "@/lib/utils";

const surface = "w-full max-w-sm rounded-3xl border border-foreground/15 bg-muted/20 p-4 sm:p-5";

export function SkillSpotlight({ skills }: {
  skills: readonly { name: string; tools: readonly string[] }[];
}) {
  const [selected, setSelected] = useState<string>();
  const active = skills.find(({ name }) => name === selected) ?? skills[0];
  if (!active) return null;

  return (
    <section className={surface}>
      <h3 className="flex items-center gap-2 text-sm font-semibold"><Code className="size-4 text-muted-foreground" aria-hidden="true" /> Skill spotlight</h3>
      <div role="group" aria-label="Choose a discipline" className="mt-4 flex flex-wrap gap-1 rounded-xl border bg-background p-1">
        {skills.map(({ name }) => (
          <button key={name} type="button" aria-pressed={active.name === name} onClick={() => setSelected(name)} className="min-h-9 flex-1 cursor-pointer rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-2 aria-pressed:bg-foreground aria-pressed:text-background">
            {name}
          </button>
        ))}
      </div>
      <ul aria-label={`Tools for ${active.name}`} aria-live="polite" className="mt-3 flex min-h-14 flex-wrap content-start gap-1.5">
        {active.tools.map((tool) => <li key={tool} className="rounded-lg border border-dashed border-foreground/25 bg-background px-2 py-1 font-mono text-xs motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1">{tool}</li>)}
      </ul>
    </section>
  );
}

export function ConnectionHub({ hub, nodes }: {
  hub: string;
  nodes: readonly { label: string; initials: string; detail: string }[];
}) {
  const [selected, setSelected] = useState<string>();
  const active = nodes.find(({ label }) => label === selected) ?? nodes[0];
  if (!active) return null;
  const middle = Math.ceil(nodes.length / 2);

  return (
    <section className={surface}>
      <h3 className="text-sm font-semibold">Connection hub</h3>
      <div role="group" aria-label="Explore connections" className="my-4 grid grid-cols-[1fr_auto_1fr] items-center rounded-2xl border bg-[radial-gradient(circle_at_center,var(--muted),var(--background)_75%)] p-2">
        {[nodes.slice(0, middle), nodes.slice(middle)].map((branch, index) => (
          <div key={index} className={cn("grid min-w-0 gap-2", index === 1 && "col-start-3 row-start-1")}>
            {branch.map((node) => (
              <div key={node.label} className={cn("flex items-center", index === 1 && "flex-row-reverse")}>
                <button type="button" aria-label={node.label} aria-pressed={node.label === active.label} onClick={() => setSelected(node.label)} className="z-10 grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border bg-background font-mono text-xs transition-colors hover:bg-accent focus-visible:outline-2 aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:ring-3 aria-pressed:ring-foreground/15">
                  {node.initials}
                </button>
                <span aria-hidden="true" className={cn("h-px flex-1 bg-foreground/20 transition-colors", node.label === active.label && "bg-foreground/75 shadow-[0_0_6px_currentColor]")} />
              </div>
            ))}
          </div>
        ))}
        <span className="col-start-2 row-start-1 grid min-h-16 max-w-24 place-items-center gap-1 rounded-xl border bg-background px-2 py-2 text-center text-xs font-semibold [overflow-wrap:anywhere]"><LayoutGrid aria-hidden="true" className="size-4 text-muted-foreground" />{hub}</span>
      </div>
      <div aria-live="polite" className="rounded-xl border bg-background px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        <p key={active.label} className="motion-safe:animate-in motion-safe:fade-in-0"><strong className="block text-foreground">{active.label}</strong>{active.detail}</p>
      </div>
    </section>
  );
}

export function WorkflowStepper({ steps }: {
  steps: readonly { label: string; detail: string }[];
}) {
  const [selected, setSelected] = useState(0);
  const current = Math.min(selected, steps.length - 1);
  if (current < 0) return null;

  return (
    <section className={surface}>
      <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Workflow</h3><span className="font-mono text-xs text-muted-foreground">{current + 1} / {steps.length}</span></div>
      <ol className="my-3 grid gap-1">
        {steps.map(({ label }, index) => (
          <li key={label}>
            <button type="button" aria-current={index === current ? "step" : undefined} onClick={() => setSelected(index)} className="group flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2 text-left text-xs transition-colors hover:bg-accent focus-visible:outline-2 aria-[current=step]:border-foreground/15 aria-[current=step]:bg-background">
              <span className="grid size-6 shrink-0 place-items-center rounded-full border font-mono group-aria-[current=step]:bg-foreground group-aria-[current=step]:text-background">
                {index < current ? <><Check aria-hidden="true" className="size-3" /><span className="sr-only">Completed</span></> : index + 1}
              </span>
              {label}
            </button>
          </li>
        ))}
      </ol>
      <div aria-live="polite" className="min-h-11 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
        <p key={current} className="motion-safe:animate-in motion-safe:fade-in-0">{steps[current].detail}</p>
      </div>
    </section>
  );
}

export function HaloLink({ href, label, description }: {
  href: string;
  label: string;
  description?: string;
}) {
  return (
    <div className={cn(surface, "grid place-items-center gap-5 bg-[radial-gradient(ellipse_at_top,var(--muted),var(--background)_75%)] py-7 text-center")}>
      <a href={href} className="inline-flex min-h-12 max-w-full items-center gap-2 rounded-full border border-foreground/20 bg-foreground py-1 pr-1 pl-3 text-sm font-medium text-background ring-4 ring-foreground/10 hover:ring-6 focus-visible:outline-2 focus-visible:outline-offset-6 motion-safe:transition-shadow">
        <span className="[overflow-wrap:anywhere]">{label}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground"><ArrowUpRight aria-hidden="true" className="size-4" /></span>
      </a>
      {description && <p className="max-w-56 text-xs leading-relaxed text-muted-foreground">{description}</p>}
    </div>
  );
}
