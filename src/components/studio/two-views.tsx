"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { projectLines } from "@/lib/studio-copy";
import type { WallItem } from "@/lib/work-wall";
import { Wall } from "./work-wall";
import { TabIcon } from "./tab-icon";
import { WorkList } from "./work-list";

const shown = 4;
/** The home page shows a short selection; the designs page has the rest. */
const selected = 6;

/** The single-column page: selected projects, then design work and whatever follows. */
export function TwoViews({ products, craft, children }: { products: WallItem[]; craft: WallItem[]; children: ReactNode }) {
  return (
    <div className="studio-views">
      <WorkList heading="Projects" icon="products" id="projects" label="Selected work" action="open-project" schema="Project"
        footer={<p className="studio-all"><Link href="/projects">See more</Link></p>}
        items={products.slice(0, shown).map((item) => ({
          id: item.id, title: item.title, href: item.href!, visit: item.href!, building: item.building, agent: item.agent,
          text: projectLines[item.id.replace(/^project-/, "")] ?? item.text,
          tags: item.label ? [item.label] : undefined,
          meta: item.year ? [String(item.year)] : undefined,
          // eslint-disable-next-line @next/next/no-img-element -- Small local marks.
          mark: item.icon ? <img src={item.icon} alt="" width="42" height="42" /> : item.title[0],
          film: item.video && item.poster ? { src: item.video, poster: item.poster, ratio: item.width && item.height ? item.width / item.height : undefined } : undefined,
          art: item.image ? <>
            <Image src={item.image} alt="" fill sizes="(min-width: 640px) 600px, 92vw" className={item.imageDark ? "studio-light-art" : undefined} />
            {item.imageDark && <Image src={item.imageDark} alt="" fill sizes="(min-width: 640px) 600px, 92vw" className="studio-dark-art" />}
          </> : null,
        }))} />
      {craft.length > 0 && <section className="studio-section studio-design">
        <div className="studio-heading"><h2><TabIcon name="craft" />Design</h2></div>
        <Wall items={craft.slice(0, selected)} />
      </section>}
      {children}
    </div>
  );
}
