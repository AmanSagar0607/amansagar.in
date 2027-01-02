"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { DesignItemPreview } from "@/components/design-item-preview";
import { WritingCover } from "@/components/writing-cover";
import { agentAction } from "@/lib/agent-action";
import { selectForIndex, type WallItem, type WallKind } from "@/lib/work-wall";
import { ComponentTile } from "./component-tile";
import { PhotoWall, placePhotos } from "./photo-wall";
import { FilmControls, FilmPicture, useFilm } from "./project-film";
import { ProjectRows } from "./project-rows";
import { TabIcon } from "./tab-icon";
import { WorkViewer, type ViewerHandle } from "./work-viewer";

const filters = [["index", "Index"], ["products", "Product"], ["craft", "Design"], ["writing", "Writing"], ["photos", "Photos"]] as const;
type Filter = (typeof filters)[number][0];
const intros: Partial<Record<Filter, string>> = {
  products: "Product engineering: taking an idea through interface, backend and release.",
  craft: "Design engineering: interfaces, motion and every component I have built, in code.",
};
/** Lets the identity column choose a tab. */
export const studioFilterEvent = "studio-filter";
// Section names used by older homepage links.
const aliases: Record<string, Filter> = { projects: "products", designs: "craft" };
const toFilter = (value: string): Filter | undefined => filters.find(([id]) => id === value)?.[0] ?? aliases[value];

/** Height over width of each item, placed for a phone, for a middling page and for a wide one. */
function arrangeShapes(items: WallItem[], most: number) {
  const shapes = items.map((item) => item.width && item.height ? Math.min(1.5, Math.max(0.45, item.height / item.width))
    : item.motion ? 0.9 : 0.625);
  // A wide film gets two columns. A tall one is already large in a single column.
  const place = (columns: number) => levelColumns(placePhotos(shapes.map((shape, index) => ({ shape, pinned: index === 0 && items[0].kind === "products" && shape < 0.7 })), columns), items, columns);
  return [place(1), place(2), place(most)];
}

/** Live previews have no size of their own, so they stretch or shrink until the columns end together. */
function levelColumns({ spots }: ReturnType<typeof placePhotos>, items: WallItem[], columns: number) {
  const gap = 0.04;
  const stacks = Array.from({ length: columns }, (_, column) => spots.map((spot, index) => ({ spot, flexible: Boolean(items[index].motion) })).filter(({ spot }) => spot.span === 1 && spot.column === column));
  const depth = (stack: typeof stacks[number]) => stack.reduce((sum, { spot }) => sum + spot.shape + gap, stack[0]?.spot.above ?? 0);
  const fixed = (stack: typeof stacks[number]) => depth(stack) - stack.reduce((sum, { spot, flexible }) => sum + (flexible ? spot.shape : 0), 0);
  const goal = Math.max(stacks.reduce((sum, stack) => sum + depth(stack), 0) / columns, ...stacks.map((stack) => fixed(stack) + 0.65 * stack.filter(({ flexible }) => flexible).length));
  for (const stack of stacks) {
    const previews = stack.filter(({ flexible }) => flexible).length;
    const shape = previews ? Math.min(1.5, Math.max(0.65, (goal - fixed(stack)) / previews)) : 0;
    let above = stack[0]?.spot.above ?? 0;
    for (const { spot, flexible } of stack) {
      if (flexible) spot.shape = shape;
      spot.above = above;
      above += spot.shape;
    }
  }
  const ends = spots.map((spot) => ({ height: spot.above + spot.shape * spot.span, gaps: spot.gaps + spot.shape * (spot.span - 1) }));
  return { spots, ...ends.reduce((best, end) => (end.height + end.gaps * gap > best.height + best.gaps * gap ? end : best)) };
}

/** CSS picks the layout, so the page is right before any script runs. */
function vars(layouts: Record<string, number>[]) {
  return Object.fromEntries(layouts.flatMap((layout, index) => Object.entries(layout).map(([name, value]) => [`--${name}-${index}`, Number(value.toFixed(4))]))) as CSSProperties;
}

/**
 * A masonry grid. Products and photos open in the viewer; everything else is a link.
 * With `natural`, every item keeps its own shape, in columns filled from the top.
 */
export function Wall({ items, id, natural = false }: { items: WallItem[]; id?: string; natural?: boolean }) {
  const viewer = useRef<ViewerHandle>(null);
  const viewable = items.filter((item) => opensViewer(item));
  function open(event: MouseEvent<HTMLElement>, item: WallItem) {
    // Modified clicks keep normal link behaviour.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.current?.open(viewable.indexOf(item), viewable);
  }
  const tile = (item: WallItem) => <Tile key={item.id} item={item} priority={items.indexOf(item) < 4} onOpen={(event) => open(event, item)} />;
  if (natural) {
    // Screenshots need room to be read. Components are small, so they fit three across.
    const most = items[0]?.kind === "craft" ? 3 : 2;
    const walls = arrangeShapes(items, most);
    return <>
      <div className="studio-wall-frame">
        <ul id={id} className="index-wall" style={{ ...vars(walls.map(({ height, gaps }) => ({ height, gaps }))), "--most": most } as CSSProperties}>
          {items.map((item, index) => <li key={item.id} style={vars(walls.map(({ spots }) => spots[index]))}>{tile(item)}</li>)}
        </ul>
      </div>
      <WorkViewer ref={viewer} />
    </>;
  }
  return (
    <>
      <div className="studio-wall-frame"><div id={id} className={`studio-wall${items[0]?.kind === "writing" ? " writing-wall" : ""}`}>
        {items.map(tile)}
      </div></div>
      <WorkViewer ref={viewer} />
    </>
  );
}

const opensViewer = (item: WallItem) => Boolean(item.image && !item.slug);

type WorkProps = { items: WallItem[]; archive: WallItem[]; skills?: ReactNode; links: Partial<Record<WallKind, [label: string, href: string]>>; children: ReactNode };

export function WorkWall({ items, archive, skills, links, children }: WorkProps) {
  const [filter, setFilter] = useState<Filter>("index");
  const available = filters.filter(([id]) => id === "index" || items.some((item) => item.kind === id));

  useEffect(() => {
    const read = () => {
      const show = new URLSearchParams(location.search).get("show") ?? "";
      const anchor = location.hash.slice(1);
      // Older links point at homepage sections, such as /#writing.
      setFilter(toFilter(show) ?? toFilter(anchor) ?? "index");
    };
    read();
    const pick = (event: Event) => choose((event as CustomEvent<Filter>).detail);
    window.addEventListener("popstate", read);
    window.addEventListener(studioFilterEvent, pick);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener(studioFilterEvent, pick);
    };
  }, []);

  function choose(next: Filter) {
    setFilter(next);
    const url = new URL(location.href);
    url.hash = "";
    if (next === "index") url.searchParams.delete("show");
    else url.searchParams.set("show", next);
    history.replaceState(history.state, "", url);
  }

  // The tab answers at once, and the work below follows without blocking it.
  const shown = useDeferredValue(filter);
  const all = shown === "index" ? undefined : links[shown];
  return (
    <div className="studio-work">
      <div role="group" aria-label="Show" className="studio-tabs">
        {available.map(([id, label]) => (
          <button key={id} type="button" className="studio-tab" aria-pressed={filter === id} data-ui-sound="activate" onClick={() => choose(id)}><TabIcon name={id} />{label}</button>
        ))}
      </div>
      {intros[shown] && <p className="studio-note-line studio-intro-line">{intros[shown]}</p>}
      {shown === "photos" ? <PhotoWall items={items.filter((item) => item.kind === "photos")} />
        : <div>
          <Wall id="projects" natural={shown !== "writing"} items={shown === "index" ? selectForIndex(items) : items.filter((item) => item.kind === shown)} />
        </div>}
      {all && <p className="studio-all"><Link href={all[1]}>{all[0]}</Link></p>}
      {shown === "products" && archive.length > 0 && <section className="studio-section">
        <div className="studio-heading"><h2>Archive</h2></div>
        <p className="studio-note-line">Earlier projects and studies, kept for the record.</p>
        <ProjectRows items={archive} meta="year" />
      </section>}
      <section id="experience" className="studio-experience" hidden={shown !== "index"}>{children}</section>
      {skills && <section id="skills" className="studio-experience" hidden={shown !== "index"}>{skills}</section>}
    </div>
  );
}

function Tile({ item, priority, onOpen }: { item: WallItem; priority: boolean; onOpen: (event: MouseEvent<HTMLElement>) => void }) {
  const film = useFilm();
  if (item.kind === "note") return <div className="studio-cell studio-shape-note studio-note" id={item.id}><p>{item.text}</p></div>;

  const viewer = opensViewer(item);
  const external = item.href && !item.href.startsWith("/");
  const shape = item.size ?? (item.kind === "photos" ? "photo" : item.kind === "writing" ? "cover" : "screen");
  const sizes = item.size ? "(min-width: 1280px) 541px, (min-width: 1024px) 560px, 92vw" : item.kind === "photos" ? "(min-width: 1024px) 268px, 46vw" : "(min-width: 1024px) 410px, (min-width: 640px) 46vw, 92vw";
  const media = (
    <span className="studio-media" data-kind={item.kind} data-film={item.video ? "" : undefined}>
      {item.kind === "writing" ? <WritingCover title={item.title} slug={item.slug!} image={item.image} />
        : item.component ? <ComponentTile id={item.component} />
        : item.motion ? <DesignItemPreview motion={item.motion} />
        : item.video && item.poster ? <FilmPicture film={film} source={{ src: item.video, poster: item.poster }} />
        : item.image && <>
          <Image src={item.image} alt="" fill priority={priority} sizes={sizes} className={item.imageDark ? "studio-light-art" : undefined} />
          {item.imageDark && <Image src={item.imageDark} alt="" fill loading="lazy" sizes={sizes} className="studio-dark-art" />}
        </>}
    </span>
  );
  const tag = item.building && <span className="studio-building">Building</span>;
  const caption = item.kind !== "photos" && (
    <span className="studio-caption">
      <span><strong>{item.building && <i className="studio-dot" />}{item.title}</strong><span>{item.kind === "writing" ? item.text ?? item.label : item.label}</span></span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={viewer ? "M9 5H5v4m0-4 5 5m5 9h4v-4m0 4-5-5" : external ? "M8 16 16.5 7.5M9 7h8v8" : "M5 12h13m-5-5 5 5-5 5"} />
      </svg>
    </span>
  );
  const tile = item.kind === "photos"
    ? <button type="button" className="studio-tile" data-tile={item.id} aria-haspopup="dialog" aria-label={`View photo: ${item.title || "Untitled"}`} onClick={onOpen}>{media}</button>
    : <Link href={item.href!} className="studio-tile" data-tile={item.id} aria-haspopup={viewer ? "dialog" : undefined} onClick={viewer ? onOpen : undefined}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...agentAction(item.agent ? "open-project" : "navigate", item.label ? `${item.title}, ${item.label}` : item.title, { href: item.href! })}>{media}{tag}{caption}</Link>;
  const controls = item.video && item.poster && <FilmControls film={film} title={item.title} />;
  return item.agent
    ? <AgentReadable as="article" schema="Project" data={item.agent} className={`studio-cell studio-shape-${shape}`}>{tile}{controls}</AgentReadable>
    : <div className={`studio-cell studio-shape-${shape}`}>{tile}</div>;
}
