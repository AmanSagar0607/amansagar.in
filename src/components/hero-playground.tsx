"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { AIOrb } from "@/components/ai-orb";
import { AmanSignature } from "@/components/aman-signature";
import { SiteBrandMark } from "@/components/site-brand-mark";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import styles from "./hero-playground.module.css";

const items = [
  { id: "orb", title: "AI Orb", detail: "A little experiment in motion and voice.", side: "left", top: 65 },
  { id: "signature", title: "Signature", detail: "Drawn one stroke at a time.", side: "right", top: 110 },
  { id: "brand", title: "Ribbon mark", detail: "The folded ribbon behind this portfolio.", side: "left", top: 360 },
] as const;
type Item = (typeof items)[number];

function Artwork({ id, expanded = false }: { id: Item["id"]; expanded?: boolean }) {
  if (id === "orb") return <AIOrb state={expanded ? "speaking" : "idle"} />;
  if (id === "signature") return <AmanSignature />;
  return <SiteBrandMark size={192} className={expanded ? "size-40" : "size-16"} />;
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

export function HeroPlayground({ children }: { children: ReactNode }) {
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
      <aside className={styles.experiments} aria-label="Interactive experiments">
        {items.map((item) => <DesktopItem key={item.id} item={item} onOpen={() => open(item)} />)}
      </aside>
      <Dialog open={Boolean(active) && !minimized} onOpenChange={(open) => { if (!open) setActive(undefined); }}>
        <DialogContent showCloseButton={false} className={`gap-0 border-0 bg-transparent p-0 shadow-none ${maximized ? "sm:max-w-4xl" : "sm:max-w-lg"}`}>
          <motion.div className="overflow-hidden rounded-xl border bg-background shadow-2xl" key={active?.id} drag={!reduceMotion && !maximized} dragListener={false} dragControls={controls} dragMomentum={false} dragConstraints={{ left: -100, right: 100, top: -80, bottom: 80 }}>
            <header onPointerDown={(event) => controls.start(event)} className="flex touch-none items-center gap-2 border-b bg-muted/70 px-3 py-3">
              <DialogClose aria-label="Close experiment" className="size-4 rounded-full border border-black/15 bg-red-400 focus-visible:outline-2" />
              <button type="button" aria-label="Minimize experiment" onClick={() => setMinimized(true)} className="size-4 rounded-full border border-black/15 bg-amber-400 focus-visible:outline-2" />
              <button type="button" aria-label={maximized ? "Restore experiment" : "Expand experiment"} onClick={() => setMaximized(!maximized)} className="size-4 rounded-full border border-black/15 bg-emerald-500 focus-visible:outline-2" />
              <DialogTitle className="ml-2 text-xs font-medium">{active?.title}</DialogTitle>
            </header>
            <div className="grid min-h-72 justify-items-center gap-4 p-6">
              <DialogDescription>{active?.detail}</DialogDescription>
              <div key={run} className="flex w-full max-w-xs items-center justify-center">{active && <Artwork id={active.id} expanded />}</div>
              <button type="button" onClick={() => setRun((value) => value + 1)} className="rounded-full border px-3 py-1.5 text-xs">Replay</button>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
      {active && minimized && <button type="button" onClick={() => setMinimized(false)} className="fixed bottom-5 left-5 z-40 rounded-full border bg-background px-4 py-2 text-sm shadow-lg">Restore {active.title}</button>}
    </div>
  );
}
