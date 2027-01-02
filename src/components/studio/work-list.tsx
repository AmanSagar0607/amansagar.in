"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import { animateChange } from "@/lib/after-paint";
import { FilmControls, FilmPicture, useFilm, type FilmSource } from "./project-film";
import { TabIcon, type TabIconName } from "./tab-icon";
import "./work-list.css";

export type ListItem = {
  id: string;
  title: string;
  href: string;
  text?: string;
  /** Artwork drawn on the server: an image or a writing cover. */
  art: ReactNode;
  /** Plays in place of the artwork. */
  film?: FilmSource;
  /** A product mark shown in the list in place of the artwork. */
  mark?: ReactNode;
  /** Short facts shown on the cards that open under a row. */
  tags?: string[];
  meta?: string[];
  /** Where "Visit" goes, when it differs from the case page. */
  visit?: string;
  building?: boolean;
  agent?: Parameters<typeof AgentReadable>[0]["data"];
};

type Shape = "list" | "grid";
const shapes = [["list", "List view"], ["grid", "Grid view"]] as const;

/** A list or grid of work. A row opens a small fan of previews; a grid picture opens large. */
export function WorkList({ heading, icon, items, label, schema, action, footer, id }: {
  heading: string; icon: TabIconName; items: ListItem[]; label: string; schema?: "Project"; action: "open-project" | "open-post";
  footer?: ReactNode; id?: string;
}) {
  const [shape, setShape] = useState<Shape>("list");
  /** The button answers before the list has changed. */
  const [picked, setPicked] = useState<Shape>("list");
  const [open, setOpen] = useState<ListItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => { try { if (localStorage.getItem(`work-shape-${icon}`) === "grid") { setShape("grid"); setPicked("grid"); } } catch { /* Storage can be disabled. */ } }, [icon]);
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  const prefix = useId().replace(/[^a-z\d]/gi, "");
  const [switched, setSwitched] = useState(false);
  /** Names a part so the browser can move it from its old place to its new one. */
  const morph = (kind: "media" | "title", id: string) => ({
    "data-morph": true, "data-morph-kind": kind,
    style: { "--morph": `${kind}-${prefix}-${id.replace(/[^a-z\d_-]/gi, "-")}` } as CSSProperties,
  });
  function choose(next: Shape) {
    if (next === picked) return;
    setPicked(next);
    const apply = () => { setSwitched(true); setShape(next); };
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) apply();
    else animateChange("viewSwitch", next, apply);
    try { localStorage.setItem(`work-shape-${icon}`, next); } catch { /* Storage can be disabled. */ }
  }

  return (
    <div className="work-list">
      <div className="work-list-head">
        <h2><TabIcon name={icon} />{heading}</h2>
        <div role="group" aria-label={`${heading} layout`} className="work-shape">
          {shapes.map(([key, name]) => (
            <button key={key} type="button" aria-label={name} aria-pressed={picked === key} data-ui-sound="activate" onClick={() => choose(key)}>
              <svg viewBox="0 0 20 20" data-shape={key} aria-hidden="true">
                {key === "list"
                  ? [4, 9, 14].map((y) => <rect key={y} x="2" y={y} width="16" height="2" rx="1" />)
                  : [[2, 2], [11, 2], [2, 11], [11, 11]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="7" height="7" rx="1.5" />)}
              </svg>
              <span aria-hidden="true">{name}</span>
            </button>
          ))}
        </div>
      </div>
      <ul id={id} aria-label={label} data-shape={shape} data-switched={switched || undefined} key={shape}>
        {items.map((item, index) => {
          const row = <>
            <div className="work-row">
              {shape === "grid" && item.film
                ? <span {...morph("media", item.id)} style={{ ...morph("media", item.id).style, "--film": item.film.ratio } as CSSProperties} className="work-art" data-film><FilmArt source={item.film} title={item.title} onOpen={() => setOpen(item)} /></span>
                : shape === "grid"
                ? <button type="button" {...morph("media", item.id)} className="work-art" aria-haspopup="dialog" aria-label={`Preview ${item.title}`} onClick={() => setOpen(item)}>{item.art}</button>
                : <span {...morph("media", item.id)} className="work-art" data-mark={item.mark ? "" : undefined} aria-hidden="true">{item.mark ?? item.art}</span>}
              <div className="work-text">
                <div {...morph("title", item.id)} className="work-title">
                <h3><Link href={item.href} {...agentAction(action, item.title, { href: item.href })}>{item.title}</Link>{item.building && <span className="studio-building">Building</span>}</h3>
                </div>
                {item.text && <p>{item.text}</p>}
              </div>
              {item.meta?.[0] && <span className="work-meta">{item.meta[0]}</span>}
            </div>
            {shape === "list" && <div className="work-fan" aria-hidden="true"><div>
              <span className="work-card" style={item.film && ({ "--film": item.film.ratio } as CSSProperties)}>{item.film ? <FanFilm source={item.film} /> : item.art}</span>
              {item.tags?.length ? <span className="work-card">{item.tags.slice(0, 3).map((tag) => <b key={tag}>{tag}</b>)}</span> : null}
              {item.meta?.length ? <span className="work-card">{item.meta.map((line) => <b key={line}>{line}</b>)}</span> : null}
            </div></div>}
          </>;
          return (
            <li key={item.id} style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
              {schema && item.agent ? <AgentReadable as="article" schema={schema} data={item.agent}>{row}</AgentReadable> : row}
            </li>
          );
        })}
      </ul>
      {footer}
      {open && <dialog ref={dialog} className="work-view" aria-label={open.title} onClose={() => setOpen(null)}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <button type="button" className="work-view-close" aria-label="Close preview" onClick={() => dialog.current?.close()}>×</button>
        <div className="work-view-art">{open.film ? <video src={open.film.src} poster={open.film.poster} controls muted loop playsInline autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} aria-label={`${open.title} film`} /> : open.art}</div>
        <div className="work-view-foot">
          <div><strong>{open.title}</strong>{open.text && <p>{open.text}</p>}</div>
          <Link href={open.visit ?? open.href} {...(open.visit?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>Visit ↗</Link>
        </div>
      </dialog>}
    </div>
  );
}

function FilmArt({ source, title, onOpen }: { source: FilmSource; title: string; onOpen: () => void }) {
  const film = useFilm();
  return <>
    <FilmPicture film={film} source={source} />
    <button type="button" className="film-open" aria-haspopup="dialog" aria-label={`Preview ${title}`} onClick={onOpen} />
    <FilmControls film={film} title={title} />
  </>;
}

/** The small card under a row. It is clipped until the row is hovered, so it plays and loads only then. */
function FanFilm({ source }: { source: FilmSource }) {
  return <FilmPicture film={useFilm()} source={source} />;
}
