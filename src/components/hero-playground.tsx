"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { DesignItemPreview } from "@/components/design-item-preview";
import type { DesignItem } from "@/lib/design-collections";
import GridReveal from "@/components/ui/rare-grid-reveal";
import ScrollProgress from "@/components/ui/rare-scroll-progress";
import VoiceNote from "@/components/ui/rare-voice-note";
import { Github, Play } from "@/components/icons";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import styles from "./hero-playground.module.css";

const items = [
  { id: "folder", title: "Gallery", detail: "Selected designs and interface experiments.", side: "left", top: 65 },
  { id: "memes", title: "Meme GIFs", detail: "Two reactions for a day of shipping code.", side: "right", top: 90 },
  { id: "music", title: "Music", detail: "Listen to the current track or a pinned music pick.", side: "left", top: 335 },
  { id: "github", title: "GitHub activity", detail: "Recent contributions from GitHub.", side: "right", top: 360 },
  { id: "grid", title: "Ribbon reveal", detail: "Watch the portfolio mark resolve from a grid.", side: "left", top: 605 },
  { id: "voice", title: "Voice note", detail: "A short synthesized introduction to the portfolio.", side: "right", top: 630 },
] as const;
type Item = (typeof items)[number];

function GalleryFolder() {
  return <><span className={styles.folderIcon} aria-hidden="true" /><span>Gallery</span></>;
}

function Artwork({ id, expanded = false }: { id: Item["id"]; expanded?: boolean }) {
  if (id === "music") return <Play aria-hidden="true" className="size-10" />;
  if (id === "memes") return expanded ? <MemeGifs /> : (
    <Image src="/meme-one-line-fix.png" alt="" width={320} height={180} className="w-full rounded-md" />
  );
  if (id === "grid") return <GridReveal className="w-full" src="/brand-dark-192.webp" alt="Aman Sagar ribbon mark" aspect={1} />;
  if (id === "voice") return expanded ? <VoiceNote src="/portfolio-intro.wav" duration={9} size="sm" /> : <Play aria-hidden="true" className="size-10" />;
  return <Github aria-hidden="true" className="size-10" />;
}

function MemeGifs() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="grid w-full content-start gap-3">
      <div className="grid grid-cols-2 gap-2">
        {([
          ["one-line-fix", "One line fix. 47 files changed."],
          ["works-locally", "Works on my machine. Production: miaow."],
        ] as const).map(([name, alt]) => (
          <Image key={name} unoptimized={playing} src={`/meme-${name}.${playing ? "gif" : "png"}`}
            alt={alt} width={320} height={180} className="w-full rounded-lg border" />
        ))}
      </div>
      <button type="button" onClick={() => setPlaying(!playing)} className="justify-self-center rounded-full border px-3 py-1.5 text-xs hover:bg-muted">
        {playing ? "Stop GIFs" : "Play GIFs"}
      </button>
    </div>
  );
}

function DesktopItem({ item, onOpen }: { item: Item; onOpen: (trigger: HTMLButtonElement) => void }) {
  const constraints = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const reduceMotion = useReducedMotion();
  const isFolder = item.id === "folder";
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
        onClick={(event) => { if (event.detail === 0 || !dragged.current) onOpen(event.currentTarget); }}
        aria-label={`Open ${item.title}`}
        aria-haspopup="dialog"
        className={isFolder ? styles.desktopFolder : styles.object}
        whileDrag={{ scale: 1.04, rotate: 0 }}
        style={{ rotate: item.side === "left" ? -5 : 5 }}
      >
        {isFolder ? <GalleryFolder /> : <>
          <span className={styles.miniBar} aria-hidden="true"><i /><i /><i /><span>{item.title}</span></span>
          <span className={styles.art}><Artwork id={item.id} /></span>
        </>}
      </motion.button>
    </div>
  );
}

export function HeroPlayground({ children, activity, gallery, music }: { children: ReactNode; activity?: ReactNode; gallery?: DesignItem[]; music: ReactNode }) {
  const [active, setActive] = useState<Item>();
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [run, setRun] = useState(0);
  const controls = useDragControls();
  const reduceMotion = useReducedMotion();
  const launchers = gallery ? items : items.filter((item) => item.id !== "folder");
  const launcher = useRef<HTMLButtonElement>(null);
  const restoreButton = useRef<HTMLButtonElement>(null);

  function open(item: Item, trigger: HTMLButtonElement) {
    launcher.current = trigger;
    setActive(item);
    setMinimized(false);
    setMaximized(false);
    setRun((value) => value + 1);
  }

  return (
    <div className={styles.stage}>
      <div className={styles.mobile} aria-label="Interactive experiments">
        {launchers.map((item) => (
          <button key={item.id} type="button" aria-haspopup="dialog" onClick={(event) => open(item, event.currentTarget)} className={item.id === "folder" ? styles.mobileFolder : "rounded-full border px-3 py-2 text-xs"}>
            {item.id === "folder" ? <GalleryFolder /> : <>{item.title} ↗</>}
          </button>
        ))}
      </div>
      {children}
      <ScrollProgress className="hidden xl:block" sections={[{ id: "stack", label: "Stack" }, { id: "projects", label: "Projects" }, { id: "writing", label: "Writing" }, { id: "experience", label: "Experience" }]} />
      <aside className={styles.experiments} aria-label="Interactive experiments">
        {launchers.map((item) => <DesktopItem key={item.id} item={item} onOpen={(trigger) => open(item, trigger)} />)}
      </aside>
      <Dialog open={Boolean(active) && !minimized} onOpenChange={(open) => { if (!open) setActive(undefined); }}>
        <DialogContent showCloseButton={false} onCloseAutoFocus={(event) => {
          event.preventDefault();
          (minimized ? restoreButton.current : launcher.current)?.focus();
        }} className={`gap-0 border-0 bg-transparent p-0 shadow-none ${maximized ? "sm:max-w-4xl" : active?.id === "folder" || active?.id === "music" ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
          <motion.div className="overflow-hidden rounded-xl border bg-background shadow-2xl" key={active?.id} drag={!reduceMotion && !maximized} dragListener={false} dragControls={controls} dragMomentum={false} dragConstraints={{ left: -100, right: 100, top: -80, bottom: 80 }}>
            <header onPointerDown={(event) => { if (!reduceMotion && !(event.target as HTMLElement).closest("button")) controls.start(event); }} className="flex touch-none items-center gap-2 border-b bg-muted/70 px-3 py-3">
              <DialogClose aria-label="Close experiment" className="size-4 rounded-full border border-black/15 bg-red-400 focus-visible:outline-2" />
              <button type="button" aria-label="Minimize experiment" onClick={() => setMinimized(true)} className="size-4 rounded-full border border-black/15 bg-amber-400 focus-visible:outline-2" />
              <button type="button" aria-label={maximized ? "Restore experiment" : "Expand experiment"} onClick={() => setMaximized(!maximized)} className="size-4 rounded-full border border-black/15 bg-emerald-500 focus-visible:outline-2" />
              <DialogTitle className="ml-2 text-xs font-medium">{active?.title}</DialogTitle>
            </header>
            <div className="grid max-h-[calc(85dvh-3rem)] min-h-0 justify-items-center gap-4 overflow-y-auto p-4 sm:p-6">
              <DialogDescription className={active?.id === "music" ? "sr-only" : undefined}>{active?.detail}</DialogDescription>
              {active?.id === "folder" ? <>
                <ul className="grid w-full min-w-0 grid-cols-2 gap-3">
                  {gallery?.map(({ href, image, motion, title }) => (
                    <li key={href} className="min-w-0">
                      <Link href={href} className="group block rounded-lg text-sm focus-visible:outline-2 focus-visible:outline-offset-4">
                        <DesignItemPreview image={image} motion={motion} />
                        <span className="mt-2 block break-words group-hover:underline">{title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/designs" className="text-sm underline underline-offset-4">View full gallery</Link>
              </> : (
                <div className={active?.id === "music" ? "w-full min-w-0" : "flex min-h-56 w-full min-w-0 justify-center overflow-auto"} key={run}>
                  {active?.id === "github" ? activity : active?.id === "music" ? music : active && <Artwork id={active.id} expanded />}
                </div>
              )}
              {active?.id === "voice" && <details className="max-w-sm text-sm text-muted-foreground"><summary className="cursor-pointer">Transcript</summary><p className="mt-2">Welcome to Aman Sagar’s portfolio. Explore projects, writing, and small experiments in design and engineering.</p></details>}
              {active?.id === "grid" && <button type="button" onClick={() => setRun((value) => value + 1)} className="rounded-full border px-3 py-1.5 text-xs">Replay</button>}
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
      {active && minimized && <button ref={restoreButton} type="button" onClick={() => setMinimized(false)} className="fixed bottom-5 left-5 z-40 rounded-full border bg-background px-4 py-2 text-sm shadow-lg">Restore {active.title}</button>}
    </div>
  );
}
