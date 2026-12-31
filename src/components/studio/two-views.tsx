"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { projectViews } from "@/lib/studio-copy";
import type { WallItem } from "@/lib/work-wall";
import { Reindeer } from "./reindeer";
import { Wall } from "./work-wall";
import { TabIcon } from "./tab-icon";
import { WorkList } from "./work-list";

const views = [
  ["product", "Product engineer", "I build the whole product."],
  ["design", "Design engineer", "I design how it feels."],
] as const;
type View = (typeof views)[number][0];
const shown = 4;
/** Which piece takes each place in the design mosaic, so photos get the tall slot and sites the wide ones. */
const mosaic = [0, 3, 6, 2, 8, 7, 1, 4, 5, 9, 10, 11];
const arrange = (items: WallItem[]) => [...mosaic.flatMap((index) => items[index] ?? []), ...items.filter((_, index) => !mosaic.includes(index))];

/** The same work told two ways. The switch changes the headline and how each project is described. */
export function TwoViews({ products, craft, children }: { products: WallItem[]; craft: WallItem[]; children: ReactNode }) {
  const [view, setView] = useState<View>("design");
  return (
    <div className="studio-views">
      <WorkList heading="Projects" icon="products" id="projects" label="Selected work" action="open-project" schema="Project"
        below={<><div role="group" aria-label="Describe my work as" className="studio-switch">
          {views.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} data-ui-sound="activate" onClick={() => setView(id)}>{label}</button>
          ))}
        </div><Reindeer /></>}
        footer={<p className="studio-all"><Link href="/projects">See more</Link></p>}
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
        <div className="studio-heading"><h2><TabIcon name="craft" />Design</h2></div>
        <Wall items={arrange(craft)} />
      </section>}
      {children}
    </div>
  );
}
