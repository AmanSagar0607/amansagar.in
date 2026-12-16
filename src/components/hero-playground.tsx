"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import Folder from "@/components/ui/rare-folder-component";
import GridReveal from "@/components/ui/rare-grid-reveal";
import ScrollProgress from "@/components/ui/rare-scroll-progress";
import VoiceNote from "@/components/ui/rare-voice-note";
import { Github, Play } from "@/components/icons";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import styles from "./hero-playground.module.css";

const items = [
  { id: "folder", title: "Project folder", detail: "Open the folder to explore selected work.", side: "left", top: 65 },
  { id: "github", title: "GitHub activity", detail: "Recent contributions from GitHub.", side: "right", top: 90 },
  { id: "grid", title: "Ribbon reveal", detail: "Watch the portfolio mark resolve from a grid.", side: "left", top: 350 },
  { id: "voice", title: "Voice note", detail: "A short synthesized introduction to the portfolio.", side: "right", top: 375 },
] as const;
type Item = (typeof items)[number];

function Artwork({ id, expanded = false }: { id: Item["id"]; expanded?: boolean }) {
  if (id === "folder") return <Folder size="sm" color="blue" />;
  if (id === "grid") return <GridReveal className="w-full" src="/brand-dark-192.webp" alt="Aman Sagar ribbon mark" aspect={1} />;
  if (id === "voice") return expanded ? <VoiceNote src="/portfolio-intro.wav" duration={9} size="sm" /> : <Play aria-hidden="true" className="size-10" />;
  return <Github aria-hidden="true" className="size-10" />;
}

function DesktopItem({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const constraints = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const reduceMotion = useReducedMotion();
  return (
    <div ref={constraints} className={styles.lane} style={{ [item.side]: "max(16px, calc((100vw - var(--shell-max)) / 2 - 232px))", top: item.top }}>
      <motion.button
        type="button"
        drag={!reduceMotion}
        dragConstraints={constraints}
        dragElastic={0.12}
        dragMomentum={false}
        onDragStart={() => { dragged.current = true; }}
        onPointerDown={() => { dragged.current = false; }}
        onClick={() => { if (!dragged.current) onOpen(); }}
        aria-label={`Open ${item.title} experiment`}
        className={styles.object}
        whileDrag={{ scale: 1.04, rotate: 0 }}
        style={{ rotate: item.side === "left" ? -5 : 5 }}
      >
        <span className={styles.miniBar} aria-hidden="true"><i /><i /><i /><span>{item.title}</span></span>
        <span className={styles.art}><Artwork id={item.id} /></span>
      </motion.button>
    </div>
  );
}

export function HeroPlayground({ children, activity }: { children: ReactNode; activity?: ReactNode }) {
  const [active, setActive] = useState<Item>();
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [run, setRun] = useState(0);
  const controls = useDragControls();
  const reduceMotion = useReducedMotion();

  function open(item: Item) {
    setActive(item);
    setMinimized(false);
    setMaximized(false);
    setRun((value) => value + 1);
  }

  return (
    <div className={styles.stage}>
      <div className={styles.mobile} aria-label="Interactive experiments">
        {items.map((item) => <button key={item.id} type="button" onClick={() => open(item)} className="rounded-full border px-3 py-2 text-xs">{item.title} ↗</button>)}
      </div>
      {children}
      <ScrollProgress className="hidden xl:block" sections={[{ id: "stack", label: "Stack" }, { id: "projects", label: "Projects" }, { id: "writing", label: "Writing" }, { id: "experience", label: "Experience" }]} />
      <aside className={styles.experiments} aria-label="Interactive experiments">
        {items.map((item) => <DesktopItem key={item.id} item={item} onOpen={() => open(item)} />)}
      </aside>
      <Dialog open={Boolean(active) && !minimized} onOpenChange={(open) => { if (!open) setActive(undefined); }}>
        <DialogContent showCloseButton={false} className={`gap-0 border-0 bg-transparent p-0 shadow-none ${maximized ? "sm:max-w-4xl" : "sm:max-w-lg"}`}>
          <motion.div className="overflow-hidden rounded-xl border bg-background shadow-2xl" key={active?.id} drag={!reduceMotion && !maximized} dragListener={false} dragControls={controls} dragMomentum={false} dragConstraints={{ left: -100, right: 100, top: -80, bottom: 80 }}>
            <header onPointerDown={(event) => { if (!reduceMotion && !(event.target as HTMLElement).closest("button")) controls.start(event); }} className="flex touch-none items-center gap-2 border-b bg-muted/70 px-3 py-3">
              <DialogClose aria-label="Close experiment" className="size-4 rounded-full border border-black/15 bg-red-400 focus-visible:outline-2" />
              <button type="button" aria-label="Minimize experiment" onClick={() => setMinimized(true)} className="size-4 rounded-full border border-black/15 bg-amber-400 focus-visible:outline-2" />
              <button type="button" aria-label={maximized ? "Restore experiment" : "Expand experiment"} onClick={() => setMaximized(!maximized)} className="size-4 rounded-full border border-black/15 bg-emerald-500 focus-visible:outline-2" />
              <DialogTitle className="ml-2 text-xs font-medium">{active?.title}</DialogTitle>
            </header>
            <div className="grid min-h-72 justify-items-center gap-4 p-6">
              <DialogDescription>{active?.detail}</DialogDescription>
              <div className="flex w-full min-w-0 justify-center overflow-auto" key={run}>
                {active?.id === "github" ? activity : active && <Artwork id={active.id} expanded />}
              </div>
              {active?.id === "folder" && <Link href="/projects" className="text-sm underline underline-offset-4">Explore projects</Link>}
              {active?.id === "voice" && <details className="max-w-sm text-sm text-muted-foreground"><summary className="cursor-pointer">Transcript</summary><p className="mt-2">Welcome to Aman Sagar’s portfolio. Explore projects, writing, and small experiments in design and engineering.</p></details>}
              {active?.id === "grid" && <button type="button" onClick={() => setRun((value) => value + 1)} className="rounded-full border px-3 py-1.5 text-xs">Replay</button>}
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
      {active && minimized && <button type="button" onClick={() => setMinimized(false)} className="fixed bottom-5 left-5 z-40 rounded-full border bg-background px-4 py-2 text-sm shadow-lg">Restore {active.title}</button>}
    </div>
  );
}
