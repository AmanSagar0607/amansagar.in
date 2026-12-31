"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { WallItem } from "@/lib/work-wall";
import { ProjectRows } from "./project-rows";
import { Wall } from "./work-wall";

/** The simple layout: one column with plain lists. */
export function SimpleWork({ items, archive, children }: { items: WallItem[]; archive: WallItem[]; children: ReactNode }) {
  const [grid, setGrid] = useState(false);
  const [all, setAll] = useState(false);
  const projects = [...items.filter((item) => item.kind === "products"), ...items.filter((item) => item.kind === "craft" && item.image), ...archive];
  const writing = items.filter((item) => item.kind === "writing");
  const shown = all ? projects : projects.slice(0, 4);
  return (
    <div className="studio-work">
      {projects.length > 0 && <section id="projects">
        <div className="studio-heading">
          <h2>Projects</h2>
          <div role="group" aria-label="Project view">
            <button type="button" aria-label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <button type="button" aria-label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>
            </button>
          </div>
        </div>
        {grid ? <Wall items={shown.filter((item) => item.image)} /> : <ProjectRows items={shown} meta="stars" />}
        {projects.length > 4 && <button type="button" className="studio-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${projects.length}`}</button>}
      </section>}
      {writing.length > 0 && <section id="writing" className="studio-section">
        <div className="studio-heading"><h2>Writing</h2></div>
        <ul className="studio-posts">
          {writing.slice(0, 5).map((post) => <li key={post.id}><Link href={post.href!}><span>{post.title}</span>{post.year && <span className="studio-row-meta">{post.year}</span>}</Link></li>)}
        </ul>
        <p className="studio-all"><Link href="/writing">All writing</Link></p>
      </section>}
      <section id="experience" className="studio-experience">{children}</section>
    </div>
  );
}
