"use client";
import { ProfileDetailIcon } from "@/components/profile-detail-icon";
import { GlassWidgetIcon } from "@/components/glass-widget-icon";
import { GlassSurface } from "@/components/ui/glass-surface";
import { IdeasHeroBanner } from "@/components/ideas-hero-banner";
import { GitHubActivityCard } from "@/components/github-activity-card";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { WidgetId, WidgetLayout } from "@/lib/hero-widgets";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useDragControls, useMotionValue, useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import { AnalyticsCard } from "@/components/analytics-card";
import { MusicLauncherPreview } from "@/components/current-activity";
import { NotepadCard } from "@/components/ui/notepad-card";
import { GlassBioPreview, GlassBioCard, type BioProfile } from "@/components/glass-bio-card";
import type { NotepadSettings } from "@/lib/notepad";
import type { GalleryPhoto, PhotoGallery } from "@/lib/photo-gallery";
import GridReveal from "@/components/ui/rare-grid-reveal";
import ScrollProgress from "@/components/ui/rare-scroll-progress";
import VoiceNote from "@/components/ui/rare-voice-note";
import { ChevronLeft, ChevronRight, Code } from "@/components/icons";
import { TechnologyMark } from "@/components/technology-mark";
import type { TechnologyGroup } from "@/lib/admin/technology-stack";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DotIcon, WindowIcon } from "@/components/studio/dot-icon";
import { StudioWidgetsProvider } from "@/components/studio/studio-widgets";
import styles from "./hero-playground.module.css";

const detailWidgets = {
  focus: { label: "Focus" }, current: { label: "Current" },
  location: { label: "Location" }, availability: { label: "Availability" },
};
type DetailId = keyof typeof detailWidgets;
function isDetail(id: string): id is DetailId { return Object.hasOwn(detailWidgets, id); }

const items = [
  { id: "resume", title: "Résumé", detail: "Experience, skills, and selected work.", side: "right", top: 235 },
  { id: "focus", title: "Focus", detail: "Engineering focus.", side: "left", top: 0 },
  { id: "current", title: "Current role", detail: "Current role.", side: "right", top: 235 },
  { id: "location", title: "Location", detail: "Based in.", side: "left", top: 235 },
  { id: "availability", title: "Availability", detail: "Available for collaboration.", side: "right", top: 470 },
  { id: "ideas", title: "Ideas banner", detail: "Ideas, built into products.", side: "right", top: 0 },
  { id: "music", title: "Music", detail: "Listen to the current track or a pinned music pick.", side: "left", top: 270 },
  { id: "folder", title: "Gallery", detail: "Personal photos.", side: "right", top: 50 },
  { id: "bio", title: "Bio", detail: "About me.", side: "left", top: 38 },
  { id: "film-strip", title: "Film Strip", detail: "A roll of personal photos.", side: "right", top: 470 },
  { id: "polaroid", title: "Polaroid", detail: "A personal photo.", side: "left", top: 470 },
  { id: "playlist", title: "Playlist", detail: "Browse and play the shared playlist.", side: "right", top: 235 },
  { id: "stack", title: "Stack", detail: "Tools I use to build digital products.", side: "left", top: 470 },
  { id: "notepad", title: "Notepad", detail: "A note from Aman Sagar.", side: "right", top: 435 },
  { id: "contact", title: "Hire me", detail: "Book a call or view my resume.", side: "left", top: 0 },
  { id: "latest-post", title: "Latest Post", detail: "A post from Aman Sagar on X.", side: "right", top: 635 },
  { id: "memes", title: "Meme GIFs", detail: "Two reactions for a day of shipping code.", side: "right", top: 815 },
  { id: "github", title: "GitHub activity", detail: "Recent contributions from GitHub.", side: "left", top: 1070 },
  { id: "grid", title: "Ribbon reveal", detail: "Watch the portfolio mark resolve from a grid.", side: "left", top: 670 },
  { id: "voice", title: "Voice note", detail: "A short synthesized introduction to the portfolio.", side: "left", top: 870 },
] as const;
type Item = Omit<(typeof items)[number], "side" | "top"> & { side: "left" | "right"; top: number };
const visitorsWindow = { id: "traffic-insights", title: "Visitor analytics", detail: "Daily visitor totals for the selected reporting period. Online counts cover the last five minutes." } as const;
function VisitorCard({ onOpen, textOnly = false, days = 30, sharingUrl, cardStyle }: { cardStyle?: "custom" | "embed"; sharingUrl?: string; days?: 7 | 30 | 60 | 90; onOpen?: (trigger: HTMLButtonElement) => void; textOnly?: boolean }) {
  const reduceMotion = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <motion.div className={textOnly ? "relative" : "relative touch-none cursor-grab active:cursor-grabbing"}
      drag={!reduceMotion && !textOnly} dragMomentum={false}
      dragConstraints={{ left: -32, right: 32, top: -32, bottom: 32 }}>
      <AnalyticsCard cardStyle={cardStyle} sharingUrl={sharingUrl} days={days} textOnly={textOnly} />
      {onOpen && <motion.button ref={trigger} type="button" aria-label="Open visitor analytics" aria-haspopup="dialog"
        className="absolute inset-0 z-10 cursor-grab rounded-2xl focus-visible:outline-2 active:cursor-grabbing"
        onClick={event => { if (event.detail === 0) onOpen(event.currentTarget); }}
        onTap={event => { if (event instanceof KeyboardEvent) return; if (trigger.current) onOpen(trigger.current); }} />}
    </motion.div>
  );
}
const MobileLaunchers = createContext<ReactNode>(null);

function IdeasHero({ delay, constraints }: { delay: number; constraints: RefObject<HTMLDivElement | null> }) {
  const reduceMotion = useReducedMotion();
  return <motion.div className={`${styles.specialLane} w-[170px] max-w-full pointer-events-auto cursor-grab active:cursor-grabbing`}
    data-widget="ideas" aria-label="Ideas banner" style={{ animationDelay: `${delay}ms`, touchAction: "none" }} drag={!reduceMotion}
    dragConstraints={constraints} dragMomentum={false}>
    <IdeasHeroBanner />
  </motion.div>;
}

function ContactHero({ delay, constraints }: { delay: number; constraints: RefObject<HTMLDivElement | null> }) {
  const dragControls = useDragControls();
  const reduceMotion = useReducedMotion();
  return <motion.div data-widget="contact" className={`${styles.specialLane} w-full pointer-events-auto cursor-grab active:cursor-grabbing`}
    style={{ animationDelay: `${delay}ms`, touchAction: "none" }} drag={!reduceMotion} dragListener={false}
    dragControls={dragControls} dragConstraints={constraints} dragMomentum={false}
    onPointerDown={event => {
      if (!reduceMotion && !(event.target as HTMLElement).closest("a,button,input")) dragControls.start(event);
    }}>
    <GitHubActivityCard compact />
  </motion.div>;
}

export function HeroMobileLaunchers() {
  return useContext(MobileLaunchers);
}

function GalleryFolder({ photos = [] }: { photos?: Omit<GalleryPhoto, "visible">[] }) {
  if (!photos.length) return <><span className={styles.folderIcon} aria-hidden="true" /><span>Gallery</span></>;
  return <span className={styles.photoFolder}>
    <span className={styles.photoFolderStack} aria-hidden="true">
      {photos.slice(0, 3).map((photo, index) => <span key={photo.id} className={styles.photoFolderPrint} style={{ rotate: (index - 1) * 15 + "deg", left: 12 + index * 22 + "%" }}>
        <Image src={photo.url} alt="" unoptimized fill sizes="72px" className="object-cover" />
      </span>)}
      <span className={styles.photoFolderFront}><span>✦</span></span>
    </span>
    <span className="mt-2 block text-sm font-semibold">Gallery</span>
    <span className="mt-1 inline-block rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] text-muted-foreground">{photos.length ? photos.length + " shared photos" : "Personal moments"}</span>
  </span>;
}

function PlaylistLauncherPreview() {
  return <span className={styles.detailObject}><GlassWidgetIcon kind="playlist" /><span>Playlist</span></span>;
}
function Artwork({ id, expanded = false }: { id: Item["id"]; expanded?: boolean }) {
  if (id === "stack") return <Code aria-hidden="true" className="size-10" />;
  if (id === "memes") return expanded ? <MemeGifs /> : (
    <Image src="/meme-one-line-fix.png" alt="" width={320} height={180} className="w-full rounded-md" />
  );
  if (id === "grid") return <GridReveal className="w-full" src="/brand-dark-192.webp" alt="Aman Sagar ribbon mark" aspect={1} />;
  if (id === "voice") return expanded ? <VoiceNote src="/portfolio-intro.wav" duration={9} size="sm" /> : <GlassWidgetIcon kind="voice" />;
  return <GlassWidgetIcon kind="github" />;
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

// Keep the first member's admin position and pair only within the same rail.
const companions: Record<string, string> = {
  bio: "focus", music: "location", polaroid: "stack", github: "voice",
  "traffic-insights": "resume", ideas: "current", folder: "availability",
  "film-strip": "playlist", notepad: "latest-post", grid: "memes",
};

function clusterWidgets(widgets: Map<string, ReactNode>) {
  const groups: ReactNode[] = [];
  const used = new Set<string>();
  for (const id of widgets.keys()) {
    if (used.has(id)) continue;
    const anchor = Object.keys(companions).find(key => companions[key] === id && widgets.has(key)) ?? id;
    const companion = companions[anchor];
    used.add(anchor);
    if (companion) used.add(companion);
    groups.push(
      <div className={styles.cluster} key={anchor}>
        {widgets.get(anchor)}
        {companion && widgets.get(companion)}
      </div>
    );
  }
  return groups;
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
    <motion.div className={styles.lane} data-widget={item.id} style={{ animationDelay: `${Math.min(item.top, 240)}ms`, zIndex: front ? 2 : undefined }}>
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
        onKeyDown={(event) => {
          if ((isDetail(item.id) || item.id === "stack") && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onOpen(event.currentTarget);
          }
        }}
        aria-label={`Open ${item.title}`}
        data-ui-sound={item.id === "resume" || item.id === "music" || item.id === "playlist" ? undefined : "activate"} aria-haspopup={item.id === "resume" ? undefined : "dialog"}
        className={isDetail(item.id) || item.id === "stack" || item.id === "playlist" || item.id === "resume" ? styles.detailLauncher : isFolder ? styles.desktopFolder : item.id === "bio" ? styles.bioObject : item.id === "music" ? `${styles.object} ${styles.musicObject} site-glass-card` : item.id === "film-strip" ? `${styles.object} ${styles.filmObject}` : styles.object}
        style={{ x, y }}
      >
        {item.id === "music" && <GlassSurface />}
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
    <div className="stack-window-content grid w-full items-start gap-4 sm:grid-cols-2">
      {groups.map(group => (
        <section key={group.label} className="stack-section site-glass-card min-w-0 rounded-3xl border border-border/40 p-4"><GlassSurface />
          <div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">{group.label}</h3><span className="font-mono text-[10px] text-muted-foreground">{String(group.items.length).padStart(2, "0")}</span></div>
          <ul className="flex flex-wrap gap-1.5">
            {group.items.map(label => (
              <li key={label} className="stack-chip">
                <span className="stack-chip-tile"><TechnologyMark name={label} className="stack-chip-icon"
                  fallback={<span className="stack-chip-icon stack-chip-badge" aria-hidden>{label.slice(0, 2)}</span>} /></span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function HeroPlayground({ studio = false, children, activity, gallery, music, playlist, notepad, latestPost, bio, stack, showLibrary = true, analyticsCardStyle, analyticsSharingUrl, analyticsDays = 30, visitorWindowVisibility = "hidden", layout = {}, order = [], photos, profileDetails = {} }: {
  /** Widgets open from the page and the More menu instead of floating in the margins. */
  studio?: boolean;
  children: ReactNode;
  activity?: ReactNode;
  gallery: Omit<GalleryPhoto, "visible">[];
  music: ReactNode;
  playlist: ReactNode;
  notepad?: NotepadSettings;
  latestPost: ReactNode;
  stack: TechnologyGroup[];
  layout?: WidgetLayout;
  order?: WidgetId[];
  showLibrary?: boolean;
  analyticsCardStyle?: "custom" | "embed";
  analyticsSharingUrl?: string;
  analyticsDays?: 7 | 30 | 60 | 90;
  visitorWindowVisibility?: "hidden" | "desktop" | "mobile" | "all";
  photos?: PhotoGallery;
  bio: BioProfile;
  profileDetails?: Partial<Record<DetailId, string>>;
}) {
  const [mobileVisitorsTarget, setMobileVisitorsTarget] = useState<HTMLElement | null>(null);
  useEffect(() => { setMobileVisitorsTarget(document.getElementById("mobile-visitors")); }, []);
  const [active, setActive] = useState<Item | typeof visitorsWindow>();
  const [minimized, setMinimized] = useState(false);
  const [windowOpen, setWindowOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [run, setRun] = useState(0);
  const desktop = useRef<HTMLElement>(null);
  useEffect(() => {
    // Start the stagger after hydration has yielded a paint.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => desktop.current?.setAttribute("data-ready", ""));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const [front, setFront] = useState<Item["id"]>();
  const leftBounds = useRef<HTMLDivElement>(null);
  const rightBounds = useRef<HTMLDivElement>(null);
  const controls = useDragControls();
  const reduceMotion = useReducedMotion();
  const wideWindow = active?.id === "music" || active?.id === "playlist" || active?.id === "notepad" || active?.id === "latest-post" || active?.id === "bio" || active?.id === "stack";
  const pathname = usePathname();
  const polaroid = photos?.showPolaroid !== false ? photos?.polaroid : undefined;
  const filmStrip = photos?.showFilmStrip !== false ? photos?.filmStrip : undefined;
  const priority: WidgetId[] = ["bio", "ideas", "resume", "music", "folder", "focus", "current", "location", "availability", "stack", "playlist"];
  const rank = (id: WidgetId) => order.includes(id) ? order.indexOf(id) : order.length + (priority.includes(id) ? priority.indexOf(id) : priority.length + items.findIndex(item => item.id === id));
  const sortedItems = [...items].sort((a, b) => rank(a.id) - rank(b.id));
  const launchers = sortedItems.filter(item => item.id !== "bio" && item.id !== "ideas").filter(item => !isDetail(item.id) || profileDetails[item.id]).filter(item => (item.id !== "polaroid" || polaroid) && (item.id !== "film-strip" || filmStrip?.frames.length)).filter(item => layout[item.id] !== "hidden").map(item => ({ ...item, side: (layout[item.id] === "left" || layout[item.id] === "right" ? layout[item.id] : item.side) as "left" | "right" })).filter(item => (item.id !== "folder" || showLibrary) && (item.id !== "notepad" || notepad) && (item.id !== "stack" || stack.length));
  const launcher = useRef<HTMLButtonElement>(null);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement | null>(null);
  const restoring = useRef(false);

  /** The window shrinks into its place at the foot of the page, or grows back out of it. */
  function glide(element: HTMLElement, out: boolean) {
    const box = element.getBoundingClientRect();
    const away = { translate: `${window.innerWidth / 2 - box.left - box.width / 2}px ${window.innerHeight - 44 - box.top - box.height / 2}px`, scale: "0.08", opacity: 0.3 };
    const here = { translate: "0px 0px", scale: "1", opacity: 1 };
    return element.animate(out ? [here, away] : [away, here], { duration: 360, easing: out ? "cubic-bezier(.5, 0, .75, .3)" : "cubic-bezier(.2, .8, .3, 1)", fill: out ? "forwards" : "none" });
  }
  async function minimize() {
    if (frame.current && !reduceMotion) await glide(frame.current, true).finished.catch(() => {});
    setMinimized(true);
  }
  function restore() {
    restoring.current = !reduceMotion;
    setMinimized(false);
  }

  function open(item: Item | typeof visitorsWindow, trigger: HTMLButtonElement) {
    if (item.id === "resume") {
      window.location.assign("/resume");
      return;
    }
    launcher.current = trigger;
    setActive(item);
    setWindowOpen(true);
    setMinimized(false);
    setMaximized(false);
    setRun((value) => value + 1);
  }

  if (pathname.startsWith("/admin")) return children;

  // The studio visitor line is the only way into its window, so it does not follow the classic card setting.
  const studioItems = [...launchers, visitorsWindow];

  return (
    <div className={styles.stage}>
      {studio ? <StudioWidgetsProvider value={{
        widgets: studioItems.map(({ id, title }) => ({ id, title })),
        open: (id, trigger) => { const item = studioItems.find(entry => entry.id === id); if (item) open(item as Item | typeof visitorsWindow, trigger); },
        analytics: { sharingUrl: analyticsSharingUrl, days: analyticsDays },
      }}>{children}</StudioWidgetsProvider> : <>
      <MobileLaunchers.Provider value={<div className={styles.mobile} data-hero-mobile aria-label="Interactive experiments">
        {launchers.filter(item => !isDetail(item.id)).map((item) => (
          <button key={item.id} type="button" data-ui-sound={item.id === "resume" || item.id === "music" || item.id === "playlist" ? undefined : "activate"} aria-haspopup={item.id === "resume" ? undefined : "dialog"} onClick={(event) => open(item, event.currentTarget)} className={item.id === "folder" ? styles.mobileFolder : "rounded-full border px-3 py-2 text-xs"}>
            {item.id === "folder" ? <GalleryFolder /> : <>{item.title} ↗</>}
          </button>
        ))}
      </div>}>
        {pathname !== "/" && <HeroMobileLaunchers />}
        {children}
      </MobileLaunchers.Provider>
      {pathname === "/" && mobileVisitorsTarget && createPortal(<div className="py-3"><VisitorCard cardStyle={analyticsCardStyle} sharingUrl={analyticsSharingUrl} days={analyticsDays} textOnly onOpen={visitorWindowVisibility === "all" || visitorWindowVisibility === "mobile" ? trigger => open(visitorsWindow, trigger) : undefined} /></div>, mobileVisitorsTarget)}
      {pathname === "/" && <ScrollProgress className="hidden xl:block" sections={[{ id: "projects", label: "Projects" }, { id: "experience", label: "Experience" }, { id: "writing", label: "Writing" }]} />}
      <aside ref={desktop} className={styles.experiments} data-hero-desktop aria-label="Interactive experiments">
        {(["left", "right"] as const).map((side) => {
          const bounds = side === "left" ? leftBounds : rightBounds;
          const widgets = new Map<string, ReactNode>();
          if (side === "right" && pathname === "/") {
            widgets.set("traffic-insights", <div className={styles.specialLane} data-widget="traffic-insights"><VisitorCard cardStyle={analyticsCardStyle} sharingUrl={analyticsSharingUrl} days={analyticsDays} onOpen={visitorWindowVisibility === "all" || visitorWindowVisibility === "desktop" ? trigger => open(visitorsWindow, trigger) : undefined} /></div>);
          }
          launchers.filter(item => item.side === side).forEach((item, index) => {
            widgets.set(item.id, item.id === "contact" ? <ContactHero key={item.id} delay={Math.min(index * 40, 240)} constraints={bounds} /> : <DesktopItem key={item.id} item={{ ...item, top: index * 40 } as Item} constraints={bounds}
          front={front === item.id} onRaise={() => setFront(item.id)}
          preview={item.id === "github" ? <span className="block"><span className={styles.miniBar} aria-hidden="true"><i /><i /><i /><span>GitHub activity</span></span><span className="block p-2">{activity ?? <span className="text-xs text-muted-foreground">GitHub activity is unavailable.</span>}</span></span> : item.id === "resume" ? <span className={styles.detailObject}><GlassWidgetIcon kind="resume" /><span>Résumé</span></span> : item.id === "stack" ? <span className={styles.detailObject}><ProfileDetailIcon kind="stack" /><span>Stack</span></span> : isDetail(item.id) ? <span className={styles.detailObject}><ProfileDetailIcon kind={item.id} /><span>{detailWidgets[item.id].label}</span></span> : item.id === "folder" ? <GalleryFolder photos={gallery} /> : item.id === "polaroid" && polaroid ? (
            <span className="block bg-white p-2 pb-3 text-neutral-900">
              <span className="relative block aspect-square"><Image src={polaroid.url} alt="" fill sizes="150px" className="object-cover" /></span>
              <span className="mt-2 block truncate text-center text-xs">{polaroid.alt || "Polaroid"}</span>
            </span>
          ) : item.id === "film-strip" && filmStrip ? (
            <span className="block bg-neutral-900 p-2 text-white">
              <span className="mb-2 block truncate text-center text-[10px]">{filmStrip.label || "Film Strip"}</span>
              <span className="flex gap-1 overflow-hidden border-y-4 border-dashed border-neutral-500 py-1">
                {filmStrip.frames.slice(0, 4).map(frame => <span key={frame.id} className="relative block h-24 min-w-0 flex-1"><Image src={frame.url} alt="" fill sizes="80px" className="object-cover" /></span>)}
              </span>
            </span>
          ) : item.id === "notepad" && notepad ? <span className="block p-1.5"><NotepadCard {...notepad} compact /></span> : item.id === "latest-post" ? (
            <span aria-hidden="true" className="grid justify-items-center gap-2 p-4"><GlassWidgetIcon kind="latest-post" /><span className="text-xs font-medium">{item.title}</span></span>
          ) : undefined}
          onOpen={(trigger) => open(item, trigger)} />);
          });
          return <div key={side} ref={bounds} className={styles.dragArea} data-side={side}>
            {clusterWidgets(widgets)}
          </div>;
        })}
      </aside>
      </>}
      <Dialog open={windowOpen && !minimized} onOpenChange={setWindowOpen}>
        <DialogContent showCloseButton={false} showGlassSurface={false} onCloseAutoFocus={(event) => {
          event.preventDefault();
          (minimized ? restoreButton.current : launcher.current)?.focus();
        }} className={`hero-window-dialog gap-0 border-0 bg-transparent p-0 shadow-none ${active?.id === "bio" ? "max-w-[17rem] sm:max-w-[17rem]" : active?.id === "latest-post" && !maximized ? "max-w-[calc(100vw-2rem)] sm:max-w-[24rem]" : maximized ? "sm:max-w-4xl" : active?.id === "folder" || wideWindow ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
          <motion.div ref={(element: HTMLDivElement | null) => {
            frame.current = element;
            if (element && restoring.current) { restoring.current = false; glide(element, false); }
          }} className="site-glass-card hero-window overflow-hidden rounded-3xl border shadow-2xl" key={active?.id} drag={!reduceMotion && !maximized} dragListener={false} dragControls={controls} dragMomentum={false} dragElastic={0.08} dragConstraints={studio ? { left: -520, right: 520, top: -260, bottom: 320 } : { left: -100, right: 100, top: -80, bottom: 80 }}>
            <GlassSurface frosted />
            <header onDoubleClick={(event) => { if (!(event.target as HTMLElement).closest("button")) setMaximized(!maximized); }} onPointerDown={(event) => { if (!reduceMotion && !(event.target as HTMLElement).closest("button")) controls.start(event); }} className={`flex touch-none items-center gap-2 border-b px-3 py-3 ${active?.id === "stack" ? "bg-transparent" : "bg-muted/70"}`}>
              <div className="glass-window-controls" role="group" aria-label="Window controls">
                <DialogClose data-ui-sound="activate" aria-label="Close experiment" className="glass-window-control" data-action="close">
                  <DotIcon name="close" />
                </DialogClose>
                <button type="button" aria-label="Minimize experiment" onClick={() => void minimize()} className="glass-window-control" data-action="minimize">
                  <DotIcon name="minimize" />
                </button>
                <button type="button" aria-label={maximized ? "Restore experiment" : "Expand experiment"} onClick={() => setMaximized(!maximized)} className="glass-window-control" data-action="expand">
                  <DotIcon name={maximized ? "restore" : "expand"} />
                </button>
              </div>
              <DialogTitle className="ml-2 flex items-center gap-2 text-xs font-medium">{studio && <WindowIcon id={active?.id} />}{active?.title}</DialogTitle>
            </header>
            <div className={active?.id === "latest-post" ? "grid max-h-[calc(85dvh-4rem)] min-h-0 justify-items-center overflow-y-auto p-2" : active?.id === "bio" ? "grid max-h-[calc(85dvh-3rem)] min-h-0 justify-items-center overflow-y-auto p-2" : "grid max-h-[calc(85dvh-3rem)] min-h-0 justify-items-center gap-4 overflow-y-auto p-4 sm:p-6"}>
              <DialogDescription className={(wideWindow && active?.id !== "stack") || active?.id === "folder" ? "sr-only" : undefined}>{active?.detail}</DialogDescription>
              {active?.id === "folder" ? <PhotoCarousel photos={gallery} /> : (
                <div className={wideWindow ? "w-full min-w-0" : "flex min-h-56 w-full min-w-0 justify-center overflow-auto"} key={run}>
                  {active?.id === "traffic-insights" ? <AnalyticsCard cardStyle={analyticsCardStyle} sharingUrl={analyticsSharingUrl} days={analyticsDays} expanded /> : active && isDetail(active.id) ? <section className="grid w-full content-center justify-items-center gap-4 p-4 text-center"><ProfileDetailIcon kind={active.id} /><p className="max-w-sm text-lg font-semibold leading-relaxed">{profileDetails[active.id]}</p></section> : active?.id === "resume" ? <ResumeLink /> : active?.id === "ideas" ? <IdeasHeroBanner /> : active?.id === "bio" ? <GlassBioCard profile={bio} /> : active?.id === "polaroid" && polaroid ? <PhotoCarousel photos={[polaroid]} /> :
                  active?.id === "film-strip" && filmStrip ? <PhotoCarousel photos={filmStrip.frames} /> :
                  active?.id === "contact" ? <GitHubActivityCard compact /> : active?.id === "stack" ? <StackPanel groups={stack} /> : active?.id === "github" ? activity : active?.id === "music" ? music : active?.id === "playlist" ? playlist :
                    active?.id === "latest-post" ? latestPost : active?.id === "notepad" && notepad ? <NotepadCard {...notepad} /> : active && <Artwork id={active.id} expanded />}
                </div>
              )}
              {active?.id === "voice" && <details className="max-w-sm text-sm text-muted-foreground"><summary className="cursor-pointer">Transcript</summary><p className="mt-2">Welcome to Aman Sagar’s portfolio. Explore projects, writing, and small experiments in design and engineering.</p></details>}
              {active?.id === "grid" && <button type="button" onClick={() => setRun((value) => value + 1)} className="rounded-full border px-3 py-1.5 text-xs">Replay</button>}
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
      {active && minimized && <button ref={restoreButton} type="button" onClick={restore} className={studio ? "window-dock" : "fixed bottom-5 left-5 z-40 rounded-full border bg-background px-4 py-2 text-sm shadow-lg"}>{studio && <WindowIcon id={active.id} />}<span>Restore {active.title}</span></button>}
    </div>
  );
}

function ResumeLink() {
  // The resume route can redirect externally and requires document navigation.
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a href="/resume" className="inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium">View résumé ↗</a>;
}