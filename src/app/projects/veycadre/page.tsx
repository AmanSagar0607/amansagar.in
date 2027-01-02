import { BackLink } from "@/components/back-link";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgentReadable } from "@/components/agent-readable";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { ProjectFilm } from "@/components/studio/project-film";
import { veycadre, veycadreIntro, getVeycadreFilm } from "@/lib/veycadre";
import { Crew, Icons } from "./demos";

const title = "Veycadre: Every frame, intentional.";
const url = "/projects/veycadre";

export const metadata: Metadata = {
  title: "Veycadre", description: veycadre.description,
  alternates: { canonical: url },
  openGraph: { title, description: veycadre.description, url, type: "article", images: [{ url: "/projects/veycadre/og.jpg", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description: veycadre.description, images: ["/projects/veycadre/og.jpg"] },
};

const palette = [["Vermilion", "#D84630"], ["Canvas", "#F7F3EB"], ["Ink", "#181818"], ["Type", "#E8B533"], ["Motion", "#2858B8"], ["Sound", "#286344"], ["Lens", "#784497"], ["Director", "#E9DFCB"]];

function Section({ id, heading, status, children }: { id: string; heading: string; status?: "Designed" | "In development" | "Planned"; children: React.ReactNode }) {
  return (
    <section id={id} className="qc-row">
      <div><h2>{heading}</h2>{status && <span className="qc-status" data-status={status}>{status}</span>}</div>
      <div className="qc-copy">{children}</div>
    </section>
  );
}

export default async function VeycadrePage() {
  if (!(await isPublicPageVisible(url))) notFound();
  const film = await getVeycadreFilm((await getPublicSiteSettings()).photoGallery?.veycadreFilm);
  return (
    <main className="qc">
      <AgentReadable schema="Project" data={{ id: "veycadre", title: "Veycadre", url, description: veycadre.overview, fields: { Tagline: "Every frame, intentional.", Status: "Building", Role: "Founder, Product Designer & Engineer", Category: "AI creative production studio", "Target public launch": "Early 2027, subject to product readiness" } }}>
        <header>
          <Image src="/projects/veycadre/icon.webp" alt="Veycadre app icon: a tilted frame with a line running through it" width={72} height={72} className="qc-icon" />
          <div className="back-row"><BackLink /><h1>Veycadre</h1></div>
          <p className="qc-tagline">Every frame, intentional.</p>
          <dl>
            <div><dt>Status</dt><dd>Building</dd></div>
            <div><dt>Role</dt><dd>Founder, Product Designer &amp; Engineer</dd></div>
            <div><dt>Category</dt><dd>AI creative production studio</dd></div>
            <div><dt>Target launch</dt><dd>Early 2027, if the product is ready</dd></div>
          </dl>
        </header>
        {/* A tall film stays narrow enough to fit on the screen. */}
        <figure style={{ maxWidth: `${Math.round(560 * film.width / film.height)}px` }}>
          <ProjectFilm source={film} title="Veycadre" ratio={film.width / film.height} label="Concept film for Veycadre, showing what the product is being built to do." />
        </figure>

        <Section id="vision" heading="Vision">
          <p>Veycadre is a local-first AI creative production studio built around professional editing, creative taste and persistent learning.</p>
          <p>It is being built so that Claude, Codex and other compatible assistants can turn raw footage, references and generated scenes into edited video through MCP.</p>
          <p>The assistant brings the creative reasoning. Veycadre is to own the timeline, the editing tools, the memory and the render.</p>
        </Section>
        <Section id="problem" heading="The problem">
          <p>An assistant can describe an edit well, but describing is not editing. Work gets split between a chat window, generators and a manual editor, and the reasons behind each choice are lost between them.</p>
          <p>Without a precise, repeatable timeline, asking for one small change can disturb everything around it.</p>
        </Section>
        <Section id="strategy" heading="Strategy and direction">
          <p>Work with the assistant people already use instead of locking them to one model. Keep footage on their own machine. Make every edit an explicit operation that can be inspected and undone.</p>
          <p>The creative direction treats the product as a film crew, with a named specialist for each craft.</p>
        </Section>
        <Section id="brand" heading="Brand and logo" status="Designed">
          <p>The mark is a frame seen at an angle, with a line of rhythm running through it and more frames waiting behind.</p>
          <div className="qc-logos">
            <Image src="/projects/veycadre/logo-light.webp" alt="Veycadre logo on a light background" width={1000} height={244} sizes="300px" data-on="light" />
            <Image src="/projects/veycadre/logo-dark.webp" alt="Veycadre logo on a dark background" width={1000} height={244} sizes="300px" data-on="dark" />
          </div>
          {!film.isIntro && <div className="qc-intro"><ProjectFilm source={veycadreIntro} title="Veycadre intro" ratio="4 / 5" label="Short brand intro: the logo drawn as a frame, then shown on a phone with the words Every frame, intentional." /></div>}
        </Section>
        <Section id="crew" heading="The crew" status="Designed">
          <p>Six original felt characters. Each stands for a creative capability, not a separate hosted AI agent. Pick one and try its expressions.</p>
          <Crew />
        </Section>
        <Section id="icons" heading="Icon set" status="Designed">
          <p>A custom line icon library for the editor, drawn on a 24px grid with a 1.75 stroke.</p>
          <Icons />
        </Section>
        <Section id="tokens" heading="Colour and type" status="Designed">
          <ul className="qc-palette">{palette.map(([name, hex]) => <li key={hex}><span style={{ background: hex }} /><strong>{name}</strong><code>{hex}</code></li>)}</ul>
          <p>Inter for interface text and JetBrains Mono for timecodes and values, on warm paper in the light theme and near-black in the dark one.</p>
        </Section>
        <Section id="motion" heading="Expression and motion" status="Designed">
          <p>Twelve states per character, from idle to rendering to error. A status is always written in words too, and reduced motion gets a still frame. These are early motion studies.</p>
        </Section>
        <Section id="architecture" heading="How it fits together" status="Planned">
          <ol className="qc-flow">
            <li><strong>Your assistant</strong><span>Claude, Codex or another compatible client. Creative reasoning.</span></li>
            <li><strong>MCP</strong><span>A defined set of editing actions, the same for every provider.</span></li>
            <li><strong>Veycadre</strong><span>Deterministic timeline, editing tools, creative skills and memory.</span></li>
            <li><strong>Your machine</strong><span>Local media processing and rendering. Source files stay with you.</span></li>
          </ol>
          <p>Deterministic means the same operations on the same media are designed to give the same timeline, whichever assistant asked.</p>
        </Section>
        <Section id="memory" heading="Local media and memory" status="Planned">
          <p>Media is to be processed on your machine, with a persistent creative memory so preferences and project decisions carry into the next session.</p>
          <p className="qc-stack">Planned stack: {veycadre.technologies.map(({ name }) => name).join(", ")}.</p>
        </Section>
        <Section id="progress" heading="Progress and roadmap">
          <ol className="qc-roadmap">
            <li><span className="qc-status" data-status="Designed">Designed</span>Brand identity, specifications and interactive design prototypes.</li>
            <li><span className="qc-status" data-status="In development">In development</span>The product itself. The production editing engine is not yet verified.</li>
            <li><span className="qc-status" data-status="Planned">Planned</span>Verified editing engine, commercial integrations, then a public launch targeted for early 2027.</li>
          </ol>
          <p><Link href="/projects">All projects</Link></p>
        </Section>
      </AgentReadable>
    </main>
  );
}
