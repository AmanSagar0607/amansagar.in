"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AIOrb, aiOrbPalettes, type AIOrbPalette } from "@/components/ai-orb";
import { ComponentInstallation } from "@/components/component-installation";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE_URL } from "@/lib/site-url";

export const orbDescription = "Animated canvas orb with idle, listening and speaking states.";
export const orbTopics = [
  { id: "features", label: "Features" },
  { id: "installation", label: "Installation" },
  { id: "usage", label: "Usage" },
  { id: "api", label: "API reference" },
  { id: "examples", label: "Examples" },
  { id: "accessibility", label: "Accessibility" },
  { id: "license", label: "License and usage" },
];

const repository = "https://github.com/AmanSagar0607/amansagar.in";
const usageImport = 'import { AIOrb } from "@/components/ai-orb";';
const palettes = Object.entries(aiOrbPalettes) as [AIOrbPalette, (typeof aiOrbPalettes)[AIOrbPalette]][];
const api = [
  ["state?", '"idle" | "listening" | "speaking"', '"idle"', "Controls the ribbon motion and waveform."],
  ["palette?", "AIOrbPalette", '"graphite"', "Accepts graphite, silver, amber, glacier, jade, or violet."],
  ["paused?", "boolean", "false", "Freezes the animation and leaves the orb visible."],
  ["audioLevel?", "number", "Simulated", "Pass a normalized level between 0 and 1 to drive the speaking waveform."],
  ["className?", "string", "—", "Adds classes to the orb wrapper. Override max-w-56 to change its default maximum size."],
];

function OrbVoiceExample() {
  const [listening, setListening] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!listening) return;
    let active = true;
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;

    async function listen() {
      try {
        const input = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) {
          input.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = input;
        context = new AudioContext();
        const analyser = context.createAnalyser();
        context.createMediaStreamSource(input).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        timer = setInterval(() => {
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
          setLevel(Math.min(1, rms * 5));
        }, 32);
      } catch {
        if (active) {
          setError(true);
          setListening(false);
        }
      }
    }

    void listen();
    return () => {
      active = false;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
      if (context) void context.close();
    };
  }, [listening]);

  return (
    <>
      <AIOrb state={!listening ? "idle" : level > 0.08 ? "speaking" : "listening"} audioLevel={level} />
      <Button variant="outline" size="sm" onClick={() => { setError(false); setLevel(0); setListening(!listening); }}>
        {listening ? "Stop microphone" : "Start microphone"}
      </Button>
      {error && <p role="status" className="text-xs text-muted-foreground">Microphone access is unavailable.</p>}
    </>
  );
}

function OrbPaletteExample() {
  const [palette, setPalette] = useState<AIOrbPalette>("graphite");
  return (
    <>
      <AIOrb state="listening" palette={palette} />
      <div role="group" aria-label="Orb palette" className="flex flex-wrap gap-1">
        {palettes.map(([id, color]) => (
          <button key={id} type="button" aria-label={color.label} title={color.label} aria-pressed={id === palette} onClick={() => setPalette(id)} className="grid size-9 place-items-center rounded-full border border-transparent aria-pressed:border-foreground">
            <span className="size-4 rounded-full border" style={{ backgroundColor: `hsl(${color.hue} ${color.saturation}% ${55 + color.brightness}%)` }} />
          </button>
        ))}
      </div>
    </>
  );
}

function OrbPauseExample() {
  const [paused, setPaused] = useState(true);
  return (
    <>
      <AIOrb state="speaking" paused={paused} />
      <Button variant="outline" size="sm" onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</Button>
    </>
  );
}

function Example({ title, code, children }: { title: string; code: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-2">
      <h4 className="text-sm font-medium">{title}</h4>
      <Tabs defaultValue="preview" className="min-w-0 gap-0 overflow-hidden rounded-xl border">
        <TabsList aria-label={title} className="min-w-0 rounded-none">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <TabsContent value="preview" className="flex min-w-0 flex-col items-center gap-2 p-4">{children}</TabsContent>
        <TabsContent value="code" className="min-w-0 p-2"><CodeBlock highlight>{code}</CodeBlock></TabsContent>
      </Tabs>
    </div>
  );
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section data-doc-section={id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 border-t py-4">
      <h3 className="font-semibold">{orbTopics.find((topic) => topic.id === id)?.label ?? "Source"}</h3>
      {children}
    </section>
  );
}

export type OrbBuild = { hash?: string; date?: string; stack: string };

export function AIOrbDocumentation({ code, build, previous, next }: {
  code: string | null;
  build: OrbBuild;
  previous?: { id: string; title: string };
  next?: { id: string; title: string };
}) {
  const [vote, setVote] = useState<"Yes" | "No">();

  useEffect(() => {
    try {
      const value = localStorage.getItem("ai-orb-docs-feedback");
      if (value === "Yes" || value === "No") setVote(value);
    } catch { /* Storage is optional. */ }
  }, []);

  return (
    <article className="grid min-w-0 grid-cols-[minmax(0,1fr)] text-sm">
      <DialogClose asChild><Link href="/components" className="mb-3 w-fit text-xs text-muted-foreground hover:text-foreground">← Components</Link></DialogClose>
      <dl className="mb-4 grid grid-cols-3 divide-x overflow-hidden rounded-lg border text-xs">
        <div className="min-w-0 space-y-1 p-2"><dt className="font-mono text-muted-foreground">Dependencies</dt><dd><code>motion</code></dd></div>
        <div className="min-w-0 space-y-1 p-2"><dt className="font-mono text-muted-foreground">Registry</dt><dd><a className="underline" href={`${SITE_URL}/r/ai-orb.json`} target="_blank" rel="noreferrer">AI Orb JSON</a></dd></div>
        <div className="min-w-0 space-y-1 p-2"><dt className="font-mono text-muted-foreground">Used by</dt><dd>Component showcase</dd></div>
      </dl>
      <Section id="features">
        <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
          <li>Three states with eased transitions</li>
          <li>Six color palettes</li>
          <li>Optional <code>audioLevel</code> from 0 to 1 drives the speaking waveform</li>
          <li>Pauses off-screen via <code>useInView</code></li>
          <li>Respects <code>prefers-reduced-motion</code></li>
        </ul>
      </Section>
      <Section id="installation">
        <ComponentInstallation title="AI Orb" sourceFile="ai-orb.tsx" prompt={`Add the ai-orb component from ${SITE_URL}/r/ai-orb.json to my project.`} />
        <p className="text-xs text-muted-foreground">Use Tailwind CSS v4 and the <code>cn</code> helper in <code>@/lib/utils</code> from shadcn. The <code>size-full</code> utility requires Tailwind 3.4 or later.</p>
      </Section>
      <Section id="usage">
        <CodeBlock heading="Import" highlight>{usageImport}</CodeBlock>
        <CodeBlock heading="Basic example" highlight>{'<AIOrb state="listening" palette="violet" />'}</CodeBlock>
        <CodeBlock heading="Audio-driven example" highlight>{'<AIOrb state="speaking" audioLevel={0.6} />'}</CodeBlock>
        <p className="text-xs text-muted-foreground">Pass the current normalized level from your audio source to update the waveform in real time.</p>
      </Section>
      <Section id="api">
        <div className="overflow-hidden rounded-lg border">
          <div className="grid grid-cols-[1fr_1.5fr_.9fr] gap-2 bg-muted/50 p-2 text-xs font-medium"><span>Prop</span><span>Type</span><span>Default</span></div>
          {api.map(([prop, type, value, detail]) => (
            <details key={prop} className="border-t">
              <summary className="grid cursor-pointer list-none grid-cols-[1fr_1.5fr_.9fr] gap-2 p-2 font-mono text-xs [overflow-wrap:anywhere]">
                <span>{prop}</span><span className="text-muted-foreground">{type}</span><span>{value} <span aria-hidden="true">⌄</span></span>
              </summary>
              <p className="px-2 pb-2 text-xs text-muted-foreground">{detail}</p>
            </details>
          ))}
        </div>
        <p className="text-xs text-muted-foreground"><code>AIOrbState</code> and <code>AIOrbPalette</code> are exported types. <code>aiOrbPalettes</code> contains the label and color values for each palette.</p>
      </Section>
      <Section id="examples">
        <Example title="Voice assistant" code={`${usageImport}\n\n// Supply an RMS level normalized to 0–1 from your microphone analyser.\nfunction VoiceOrb({ active, level }: { active: boolean; level: number }) {\n  const state = !active ? "idle" : level > 0.08 ? "speaking" : "listening";\n  return <AIOrb state={state} audioLevel={level} />;\n}`}><OrbVoiceExample /></Example>
        <Example title="Palette picker" code={`import { useState } from "react";\nimport { AIOrb, aiOrbPalettes, type AIOrbPalette } from "@/components/ai-orb";\n\nfunction PalettePicker() {\n  const [palette, setPalette] = useState<AIOrbPalette>("graphite");\n  return <>\n    <AIOrb state="listening" palette={palette} />\n    {(Object.keys(aiOrbPalettes) as AIOrbPalette[]).map((id) => (\n      <button key={id} aria-pressed={palette === id} onClick={() => setPalette(id)}>\n        {aiOrbPalettes[id].label}\n      </button>\n    ))}\n  </>;\n}`}><OrbPaletteExample /></Example>
        <Example title="Paused and reduced motion" code={`${usageImport}\n\n// The orb also follows the system reduced-motion preference.\n<AIOrb state="speaking" paused />`}><OrbPauseExample /></Example>
      </Section>
      <Section id="accessibility"><p className="text-muted-foreground">The wrapper uses <code>{'role="img"'}</code> and a state-specific <code>aria-label</code>. The canvas is hidden from assistive technology.</p></Section>
      <Section id="license"><p className="text-muted-foreground">Free to use and modify under the <a className="underline" href={`${repository}/blob/main/LICENSE`}>MIT License</a>. Attribution is appreciated.</p></Section>
      {code && <Section id="source"><CodeBlock heading="components/ai-orb.tsx" highlight tabIndex={0}>{code}</CodeBlock></Section>}
      <div className="flex flex-wrap items-center gap-2 border-t py-3">
        <span>Was this helpful?</span>
        {(["Yes", "No"] as const).map((answer) => <Button key={answer} size="sm" variant="outline" aria-pressed={vote === answer} onClick={() => { setVote(answer); try { localStorage.setItem("ai-orb-docs-feedback", answer); } catch { /* Storage is optional. */ } }}>{answer}</Button>)}
        {vote && <span role="status" className="text-xs text-muted-foreground">Saved on this device.</span>}
      </div>
      <nav aria-label="Adjacent components" className="flex flex-wrap justify-between gap-2 border-t py-3">
        {[previous, next].map((item, index) => item && <DialogClose asChild key={item.id}><a className="underline" href={`#${item.id}`}>{index === 0 ? `← ${item.title}` : `${item.title} →`}</a></DialogClose>)}
      </nav>
      <footer className="space-y-1 border-t pt-3 font-mono text-xs text-muted-foreground">
        <p>{[build.hash, build.date, "MIT"].filter(Boolean).join(" · ")} · <a className="underline" href={`${repository}/blob/main/src/components/ai-orb.tsx`}>Source</a></p>
        <p>{build.stack}</p>
      </footer>
    </article>
  );
}
