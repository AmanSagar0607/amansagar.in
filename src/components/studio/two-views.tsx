"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { projectViews } from "@/lib/studio-copy";
import type { WallItem } from "@/lib/work-wall";
import { Reindeer } from "./reindeer";
import { Wall } from "./work-wall";
import { WorkList } from "./work-list";

const views = [
  ["product", "Product engineer", "I build the whole product."],
  ["design", "Design engineer", "I design how it feels."],
] as const;
type View = (typeof views)[number][0];
const shown = 4;

/** The same work told two ways. The switch changes the headline and how each project is described. */
export function TwoViews({ products, craft, children }: { products: WallItem[]; craft: WallItem[]; children: ReactNode }) {
  const [view, setView] = useState<View>("design");
  return (
    <div className="studio-views">
      <WorkList heading="Projects" id="projects" label="Selected work" action="open-project" schema="Project"
        below={<><div role="group" aria-label="Describe my work as" className="studio-switch">
          {views.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} data-ui-sound="activate" onClick={() => setView(id)}>{label}</button>
          ))}
        </div><Reindeer /></>}
        footer={products.length > shown && <p className="studio-all studio-see-more"><Link href="/projects">See more</Link></p>}
        items={products.slice(0, shown).map((item) => ({
          id: item.id, title: item.title, href: item.href!, visit: item.href!, building: item.building, agent: item.agent,
          text: projectViews[item.id.replace(/^project-/, "")]?.[view] ?? item.text,
          tags: item.label ? [item.label] : undefined,
          meta: item.year ? [String(item.year)] : undefined,
          art: item.image ? <>
            <Image src={item.image} alt="" fill sizes="(min-width: 640px) 600px, 92vw" className={item.imageDark ? "studio-light-art" : undefined} />
            {item.imageDark && <Image src={item.imageDark} alt="" fill sizes="(min-width: 640px) 600px, 92vw" className="studio-dark-art" />}
          </> : null,
        }))} />
      {craft.length > 0 && <section className="studio-section">
        <div className="studio-heading"><h2>Design</h2></div>
        <Wall items={craft} />
      </section>}
      {children}
    </div>
  );
}
