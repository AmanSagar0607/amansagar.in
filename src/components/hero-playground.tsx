"use client";

import Image from "next/image";
import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useDragControls, useMotionValue, useReducedMotion } from "motion/react";
import { MusicLauncherPreview } from "@/components/current-activity";
import { NotepadCard } from "@/components/ui/notepad-card";
import { ProfileStatusBadge, ProfileStatusIcon } from "@/components/profile-status";
import type { ProfileStatus } from "@/lib/profile-status";
import type { NotepadSettings } from "@/lib/notepad";
import type { GalleryPhoto } from "@/lib/photo-gallery";
import GridReveal from "@/components/ui/rare-grid-reveal";
import ScrollProgress from "@/components/ui/rare-scroll-progress";
import VoiceNote from "@/components/ui/rare-voice-note";
import { ChevronLeft, ChevronRight, Code, Github, List, Play } from "@/components/icons";
import { TechnologyMark } from "@/components/technology-mark";
import type { TechnologyGroup } from "@/lib/admin/technology-stack";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import styles from "./hero-playground.module.css";

const items = [
  { id: "bio", title: "Bio", detail: "About me.", side: "left", top: 38 },
  { id: "stack", title: "Stack", detail: "Tools I use to build digital products.", side: "left", top: 218 },
  { id: "folder", title: "Gallery", detail: "Personal photos.", side: "right", top: 50 },
  { id: "music", title: "Music", detail: "Listen to the current track or a pinned music pick.", side: "left", top: 995 },
  { id: "playlist", title: "Playlist", detail: "Browse and play the shared playlist.", side: "right", top: 235 },
  { id: "notepad", title: "Notepad", detail: "A note from Aman Sagar.", side: "right", top: 435 },
  { id: "latest-post", title: "Latest Post", detail: "A post from Aman Sagar on X.", side: "right", top: 635 },
  { id: "memes", title: "Meme GIFs", detail: "Two reactions for a day of shipping code.", side: "right", top: 815 },
  { id: "github", title: "GitHub activity", detail: "Recent contributions from GitHub.", side: "left", top: 815 },
  { id: "grid", title: "Ribbon reveal", detail: "Watch the portfolio mark resolve from a grid.", side: "left", top: 418 },
  { id: "voice", title: "Voice note", detail: "A short synthesized introduction to the portfolio.", side: "left", top: 618 },
] as const;
type Item = (typeof items)[number];
const MobileLaunchers = createContext<ReactNode>(null);

export function HeroMobileLaunchers() {
  return useContext(MobileLaunchers);
}

function GalleryFolder() {
  return <><span className={styles.folderIcon} aria-hidden="true" /><span>Gallery</span></>;
}

function PlaylistLauncherPreview() {
  return (
    <span aria-hidden="true" className="grid w-full gap-2 rounded-xl border border-white/10 bg-linear-to-br from-[#1d4335] to-[#101d1a] p-2.5 text-white">
      <span className="grid aspect-square place-items-center rounded-lg bg-linear-to-br from-emerald-200 to-teal-700 text-emerald-950">
        <List className="size-12" />
      </span>
      <span className="text-left text-xs font-semibold">Playlist</span>
    </span>
  );
}

function Artwork({ id, expanded = false }: { id: Item["id"]; expanded?: boolean }) {
  if (id === "stack") return <Code aria-hidden="true" className="size-10" />;
  if (id === "memes") return expanded ? <MemeGifs /> : (
    <Image src="/meme-one-line-fix.png" alt="" width={320} height={180} className="w-full rounded-md" />
  );
  if (id === "grid") return <GridReveal className="w-full" src="/brand-dark-192.webp" alt="Aman Sagar ribbon mark" aspect={1} />;
  if (id === "voice") return expanded ? <VoiceNote src="/portfolio-intro.wav" duration={9} size="sm" /> : <Play aria-hidden="true" className="size-10" />;
  return <Github aria-hidden="true" className="size-10" />;
}

function PhotoCarousel({ photos }: { photos: Omit<GalleryPhoto, "visible">[] }) {
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  if (!photo) return <p className="p-5 text-sm text-muted-foreground">No photos shared yet.</p>;

  const canBrowse = photos.length > 1;
  const move = (step: number) => setIndex((current) => (current + step + photos.length) % photos.length);
  return (
    <div className="grid w-full gap-3" onKeyDown={(event) => {
      if (!canBrowse || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }}>
      <div className="relative h-[min(55dvh,32rem)] overflow-hidden rounded-xl border bg-muted/35">
        <Image key={photo.id} src={photo.url} alt={photo.alt} unoptimized fill
          sizes="(max-width: 640px) 90vw, 780px" className="object-contain" />
      </div>
      {canBrowse && (
        <div className="flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous photo" className="grid size-11 place-items-center rounded-full border hover:bg-muted" onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <span aria-live="polite" className="text-xs tabular-nums text-muted-foreground">{index + 1} / {photos.length}</span>
          <button type="button" aria-label="Next photo" className="grid size-11 place-items-center rounded-full border hover:bg-muted" onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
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

function DesktopItem({ item, constraints, front, onRaise, onOpen, preview }: {
  item: Item;
  constraints: RefObject<HTMLDivElement | null>;
  front: boolean;
  onRaise: () => void;
  onOpen: (trigger: HTMLButtonElement) => void;
  preview?: ReactNode;
}) {
  const dragged = useRef(false);
  const pointer = useRef<{ id: number; x: number; y: number; offsetX: number; offsetY: number; left: number; right: number; top: number; bottom: number }>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const isFolder = item.id === "folder";
  return (
    <motion.div className={styles.lane} style={{ top: item.top, zIndex: front ? 2 : undefined }}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : item.top / 4500, ease: "easeOut" }}>
      <motion.button
        type="button"
        onDragStartCapture={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          dragged.current = false;
          if (reduceMotion || event.button !== 0 || !constraints.current) return;
          const card = event.currentTarget.getBoundingClientRect();
          const bounds = constraints.current.getBoundingClientRect();
          pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, offsetX: x.get(), offsetY: y.get(),
            left: bounds.left - card.left, right: bounds.right - card.right, top: bounds.top - card.top, bottom: bounds.bottom - card.bottom };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const origin = pointer.current;
          if (!origin || origin.id !== event.pointerId) return;
          const dx = event.clientX - origin.x;
          const dy = event.clientY - origin.y;
          if (!dragged.current) {
            if (Math.hypot(dx, dy) < 5) return;
            dragged.current = true;
            onRaise();
          }
          x.set(origin.offsetX + Math.max(origin.left, Math.min(origin.right, dx)));
          y.set(origin.offsetY + Math.max(origin.top, Math.min(origin.bottom, dy)));
        }}
        onLostPointerCapture={() => { pointer.current = null; }}
        onClick={(event) => { if (event.detail === 0 || !dragged.current) onOpen(event.currentTarget); }}
        aria-label={`Open ${item.title}`}
        aria-haspopup="dialog"
        className={isFolder ? styles.desktopFolder : styles.object}
        style={{ x, y, rotate: item.side === "left" ? -5 : 5 }}
      >
        {preview ?? (isFolder ? <GalleryFolder /> : item.id === "music" ? <MusicLauncherPreview /> : item.id === "playlist" ? <PlaylistLauncherPreview /> : <>
          <span className={styles.miniBar} aria-hidden="true"><i /><i /><i /><span>{item.title}</span></span>
          <span className={styles.art}><Artwork id={item.id} /></span>
        </>)}
      </motion.button>
    </motion.div>
  );
}

function StackPanel({ groups }: { groups: TechnologyGroup[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {groups.map(group => (
        <section key={group.label} className="min-w-0 rounded-xl border bg-card p-3">
          <h3 className="mb-2 text-sm font-semibold">{group.label}</h3>
          <ul className="flex flex-wrap gap-1.5">
            {group.items.map(label => (
              <li key={label} className="stack-chip">
                <TechnologyMark name={label} className="stack-chip-icon"
                  fallback={<span className="stack-chip-icon stack-chip-badge" aria-hidden>{label.slice(0, 2)}</span>} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function HeroPlayground({ children, activity, gallery, music, playlist, notepad, latestPost, bio, stack }: {
  children: ReactNode;
  activity?: ReactNode;
  gallery: Omit<GalleryPhoto, "visible">[];
  music: ReactNode;
  playlist: ReactNode;
  notepad?: NotepadSettings;
  latestPost: ReactNode;
  stack: TechnologyGroup[];
  bio: { name: string; avatar: string; description: string; status?: ProfileStatus };
}) {
  const [active, setActive] = useState<Item>();
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [run, setRun] = useState(0);
  const [front, setFront] = useState<Item["id"]>();
  const leftBounds = useRef<HTMLDivElement>(null);
  const rightBounds = useRef<HTMLDivElement>(null);
  const controls = useDragControls();
  const reduceMotion = useReducedMotion();
  const wideWindow = active?.id === "music" || active?.id === "playlist" || active?.id === "notepad" || active?.id === "latest-post" || active?.id === "bio" || active?.id === "stack";
  const launchers = items.filter(item => (item.id !== "notepad" || notepad) && (item.id !== "stack" || stack.length));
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
      <MobileLaunchers.Provider value={<div className={styles.mobile} data-hero-mobile aria-label="Interactive experiments">
        {launchers.map((item) => (
          <button key={item.id} type="button" aria-haspopup="dialog" onClick={(event) => open(item, event.currentTarget)} className={item.id === "folder" ? styles.mobileFolder : "rounded-full border px-3 py-2 text-xs"}>
            {item.id === "folder" ? <GalleryFolder /> : <>{item.title} ↗</>}
          </button>
        ))}
      </div>}>
        {children}
      </MobileLaunchers.Provider>
      <ScrollProgress className="hidden xl:block" sections={[{ id: "projects", label: "Projects" }, { id: "writing", label: "Writing" }, { id: "experience", label: "Experience" }]} />
      <aside className={styles.experiments} data-hero-desktop aria-label="Interactive experiments">
        {(["left", "right"] as const).map((side) => {
          const bounds = side === "left" ? leftBounds : rightBounds;
          return <div key={side} ref={bounds} className={styles.dragArea} data-side={side}>
        {launchers.filter((item) => item.side === side).map((item) => <DesktopItem key={item.id} item={item} constraints={bounds}
          front={front === item.id} onRaise={() => setFront(item.id)}
          preview={item.id === "notepad" && notepad ? <span className="block p-1.5"><NotepadCard {...notepad} compact /></span> : item.id === "latest-post" ? (
            <span aria-hidden="true" className="grid justify-items-center gap-2 p-4"><span className="text-3xl">𝕏</span><span className="text-xs font-medium">{item.title}</span></span>
          ) : item.id === "bio" ? <span aria-hidden="true" className="grid justify-items-center gap-2 p-3">
            <span className="relative">
              <Image src={bio.avatar} alt="" unoptimized width={112} height={112} className="size-28 rounded-full border-4 border-border object-cover grayscale" />
              {bio.status && bio.status !== "hidden" && <span className="absolute top-0 right-0 grid size-7 place-items-center rounded-full border bg-card"><ProfileStatusIcon status={bio.status} /></span>}
            </span>
            <span className="text-xs font-medium">Bio</span>
          </span> : undefined}
          onOpen={(trigger) => open(item, trigger)} />)}
          </div>;
        })}
      </aside>
      <Dialog open={Boolean(active) && !minimized} onOpenChange={(open) => { if (!open) setActive(undefined); }}>
        <DialogContent showCloseButton={false} onCloseAutoFocus={(event) => {
          event.preventDefault();
          (minimized ? restoreButton.current : launcher.current)?.focus();
        }} className={`gap-0 border-0 bg-transparent p-0 shadow-none ${maximized ? "sm:max-w-4xl" : active?.id === "folder" || wideWindow ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
          <motion.div className="overflow-hidden rounded-xl border bg-background shadow-2xl" key={active?.id} drag={!reduceMotion && !maximized} dragListener={false} dragControls={controls} dragMomentum={false} dragConstraints={{ left: -100, right: 100, top: -80, bottom: 80 }}>
            <header onPointerDown={(event) => { if (!reduceMotion && !(event.target as HTMLElement).closest("button")) controls.start(event); }} className="flex touch-none items-center gap-2 border-b bg-muted/70 px-3 py-3">
              <DialogClose aria-label="Close experiment" className="size-4 rounded-full border border-black/15 bg-red-400 focus-visible:outline-2" />
              <button type="button" aria-label="Minimize experiment" onClick={() => setMinimized(true)} className="size-4 rounded-full border border-black/15 bg-amber-400 focus-visible:outline-2" />
              <button type="button" aria-label={maximized ? "Restore experiment" : "Expand experiment"} onClick={() => setMaximized(!maximized)} className="size-4 rounded-full border border-black/15 bg-emerald-500 focus-visible:outline-2" />
              <DialogTitle className="ml-2 text-xs font-medium">{active?.title}</DialogTitle>
            </header>
            <div className="grid max-h-[calc(85dvh-3rem)] min-h-0 justify-items-center gap-4 overflow-y-auto p-4 sm:p-6">
              <DialogDescription className={(wideWindow && active?.id !== "stack") || active?.id === "folder" ? "sr-only" : undefined}>{active?.detail}</DialogDescription>
              {active?.id === "folder" ? <PhotoCarousel photos={gallery} /> : (
                <div className={wideWindow ? "w-full min-w-0" : "flex min-h-56 w-full min-w-0 justify-center overflow-auto"} key={run}>
                  {active?.id === "bio" ? <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-start">
                    <div className="relative w-fit shrink-0"><Image src={bio.avatar} alt="" unoptimized width={72} height={72} className="size-18 rounded-full object-cover" /><ProfileStatusBadge status={bio.status} /></div>
                    <div><h2 className="text-lg font-semibold">{bio.name}</h2><p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{bio.description}</p></div>
                  </div> : active?.id === "stack" ? <StackPanel groups={stack} /> : active?.id === "github" ? activity : active?.id === "music" ? music : active?.id === "playlist" ? playlist :
                    active?.id === "latest-post" ? latestPost : active?.id === "notepad" && notepad ? <NotepadCard {...notepad} /> : active && <Artwork id={active.id} expanded />}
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
