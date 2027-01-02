"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { DesignItemPreview } from "@/components/design-item-preview";
import { WritingCover } from "@/components/writing-cover";
import { agentAction } from "@/lib/agent-action";
import { selectForIndex, type WallItem, type WallKind } from "@/lib/work-wall";
import { PhotoWall } from "./photo-wall";
import { FilmControls, FilmPicture, useFilm } from "./project-film";
import { ProjectRows } from "./project-rows";
import { TabIcon } from "./tab-icon";
import { WorkViewer, type ViewerHandle } from "./work-viewer";
import { Reindeer } from "./reindeer";

const filters = [["index", "Index"], ["products", "Product"], ["craft", "Design"], ["writing", "Writing"], ["photos", "Photos"]] as const;
type Filter = (typeof filters)[number][0];
const intros: Partial<Record<Filter, string>> = {
  products: "Product engineering: taking an idea through interface, backend and release.",
  craft: "Design engineering: interfaces, motion and interaction, built in code.",
};
/** Lets the identity column choose a tab. */
export const studioFilterEvent = "studio-filter";
// Section names used by older homepage links.
const aliases: Record<string, Filter> = { projects: "products", designs: "craft" };
const toFilter = (value: string): Filter | undefined => filters.find(([id]) => id === value)?.[0] ?? aliases[value];

/** A masonry grid. Products and photos open in the viewer; everything else is a link. */
export function Wall({ items, id }: { items: WallItem[]; id?: string }) {
  const viewer = useRef<ViewerHandle>(null);
  const viewable = items.filter((item) => opensViewer(item));
  function open(event: MouseEvent<HTMLElement>, item: WallItem) {
    // Modified clicks keep normal link behaviour.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.current?.open(viewable.indexOf(item), viewable);
  }
  return (
    <>
      <div className="studio-wall-frame"><div id={id} className="studio-wall">
        {items.map((item, index) => <Tile key={item.id} item={item} priority={index < 4} onOpen={(event) => open(event, item)} />)}
      </div></div>
      <WorkViewer ref={viewer} />
    </>
  );
}

const opensViewer = (item: WallItem) => Boolean(item.image && !item.slug);

type WorkProps = { items: WallItem[]; archive: WallItem[]; links: Partial<Record<WallKind, [label: string, href: string]>>; children: ReactNode };

export function WorkWall({ items, archive, links, children }: WorkProps) {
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

  const all = filter === "index" ? undefined : links[filter];
  return (
    <div className="studio-work">
      <div role="group" aria-label="Show" className="studio-tabs">
        {available.map(([id, label]) => (
          <button key={id} type="button" className="studio-tab" aria-pressed={filter === id} data-ui-sound="activate" onClick={() => choose(id)}><TabIcon name={id} />{label}</button>
        ))}
      </div>
      <Reindeer />
      {intros[filter] && <p className="studio-note-line studio-intro-line">{intros[filter]}</p>}
      {filter === "photos" ? <PhotoWall items={items.filter((item) => item.kind === "photos")} />
        : <div className={filter === "index" ? "studio-named" : undefined}>
          <Wall id="projects" items={filter === "index" ? selectForIndex(items) : items.filter((item) => item.kind === filter)} />
        </div>}
      {all && <p className="studio-all"><Link href={all[1]}>{all[0]}</Link></p>}
      {filter === "products" && archive.length > 0 && <section className="studio-section">
        <div className="studio-heading"><h2>Archive</h2></div>
        <p className="studio-note-line">Earlier projects and studies, kept for the record.</p>
        <ProjectRows items={archive} meta="year" />
      </section>}
      <section id="experience" className="studio-experience" hidden={filter !== "index"}>{children}</section>
    </div>
  );
}

function Tile({ item, priority, onOpen }: { item: WallItem; priority: boolean; onOpen: (event: MouseEvent<HTMLElement>) => void }) {
  const film = useFilm();
  if (item.kind === "note") return <div className="studio-cell studio-shape-note studio-note" id={item.id}><p>{item.text}</p></div>;

  const viewer = opensViewer(item);
  const external = item.href && !item.href.startsWith("/");
  const shape = item.size ?? (item.kind === "photos" ? "photo" : item.kind === "writing" ? "cover" : "screen");
  const sizes = item.size ? "(min-width: 1280px) 541px, (min-width: 1024px) 560px, 92vw" : item.kind === "photos" ? "(min-width: 1024px) 268px, 46vw" : "(min-width: 1024px) 268px, 92vw";
  const media = (
    <span className="studio-media" data-kind={item.kind} data-film={item.video ? "" : undefined}>
      {item.kind === "writing" ? <WritingCover title={item.title} slug={item.slug!} image={item.image} />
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
      <span><strong>{item.title}</strong><span>{item.label}</span></span>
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
