"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { projectViews } from "@/lib/studio-copy";
import type { WallItem } from "@/lib/work-wall";
import { Reindeer } from "./reindeer";
import { Wall } from "./work-wall";

const views = [
  ["product", "Product engineer", "I build the whole product."],
  ["design", "Design engineer", "I design how it feels."],
] as const;
type View = (typeof views)[number][0];

/** The same work told two ways. The switch changes the headline and how each project is described. */
export function TwoViews({ products, craft, children }: { products: WallItem[]; craft: WallItem[]; children: ReactNode }) {
  const [view, setView] = useState<View>("design");
  return (
    <div className="studio-views">
      <p className="studio-headline" aria-live="polite">{views.find(([id]) => id === view)![2]}</p>
      <div role="group" aria-label="Describe my work as" className="studio-switch">
        {views.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} data-ui-sound="activate" onClick={() => setView(id)}>{label}</button>
        ))}
      </div>
      <Reindeer />
      <section id="projects" aria-label="Selected work">
        {products.map((item, index) => {
          const line = projectViews[item.id.replace(/^project-/, "")]?.[view];
          const external = !item.href!.startsWith("/");
          const card = (
            <Link href={item.href!} className="studio-case" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="studio-case-art">
                {item.image && <Image src={item.image} alt="" fill priority={index === 0} sizes="(min-width: 800px) 600px, 92vw" className={item.imageDark ? "studio-light-art" : undefined} />}
                {item.imageDark && <Image src={item.imageDark} alt="" fill sizes="(min-width: 800px) 600px, 92vw" className="studio-dark-art" />}
              </span>
              <span className="studio-case-text">
                <strong>{item.title}</strong>
                {item.building && <span className="studio-building">Building</span>}
                {item.text && <span>{item.text}</span>}
                {line && <em key={view}>{line}</em>}
              </span>
            </Link>
          );
          return item.agent
            ? <AgentReadable key={item.id} as="article" schema="Project" data={item.agent}>{card}</AgentReadable>
            : <article key={item.id}>{card}</article>;
        })}
      </section>
      {view === "design" && craft.length > 0 && <section className="studio-section">
        <div className="studio-heading"><h2>Interface experiments</h2></div>
        <Wall items={craft} />
      </section>}
      {children}
    </div>
  );
}
