"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import { TabIcon, type TabIconName } from "./tab-icon";
import "./work-list.css";

export type ListItem = {
  id: string;
  title: string;
  href: string;
  text?: string;
  /** Artwork drawn on the server: an image or a writing cover. */
  art: ReactNode;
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
export function WorkList({ heading, icon, items, label, schema, action, below, footer, id }: {
  heading: string; icon: TabIconName; items: ListItem[]; label: string; schema?: "Project"; action: "open-project" | "open-post";
  below?: ReactNode; footer?: ReactNode; id?: string;
}) {
  const [shape, setShape] = useState<Shape>("list");
  const [open, setOpen] = useState<ListItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => { try { if (localStorage.getItem("work-shape") === "grid") setShape("grid"); } catch { /* Storage can be disabled. */ } }, []);
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  function choose(next: Shape) {
    setShape(next);
    try { localStorage.setItem("work-shape", next); } catch { /* Storage can be disabled. */ }
  }

  return (
    <div className="work-list">
      <div className="work-list-head">
        <h2><TabIcon name={icon} />{heading}</h2>
        <div role="group" aria-label={`${heading} layout`} className="work-shape">
          {shapes.map(([key, name]) => (
            <button key={key} type="button" aria-label={name} aria-pressed={shape === key} data-ui-sound="activate" onClick={() => choose(key)}>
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
      {below}
      <ul id={id} aria-label={label} data-shape={shape} key={shape}>
        {items.map((item, index) => {
          const row = <>
            <div className="work-row">
              {shape === "grid"
                ? <button type="button" className="work-art" aria-haspopup="dialog" aria-label={`Preview ${item.title}`} onClick={() => setOpen(item)}>{item.art}</button>
                : <span className="work-art" data-mark={item.mark ? "" : undefined} aria-hidden="true">{item.mark ?? item.art}</span>}
              <div className="work-text">
                <h3><Link href={item.href} {...agentAction(action, item.title, { href: item.href })}>{item.title}</Link>{item.building && <span className="studio-building">Building</span>}</h3>
                {item.text && <p>{item.text}</p>}
              </div>
              {item.meta?.[0] && <span className="work-meta">{item.meta[0]}</span>}
            </div>
            {shape === "list" && <div className="work-fan" aria-hidden="true"><div>
              <span className="work-card">{item.art}</span>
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
        <div className="work-view-art">{open.art}</div>
        <div className="work-view-foot">
          <div><strong>{open.title}</strong>{open.text && <p>{open.text}</p>}</div>
          <Link href={open.visit ?? open.href} {...(open.visit?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>Visit ↗</Link>
        </div>
      </dialog>}
    </div>
  );
}
