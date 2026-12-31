"use client";

import { useState } from "react";
import icons from "@/lib/quickicons.json";

const base = "/projects/quickcut";
const crew = [
  ["cut", "Cut", "Editing and sequence", "Split red frames. Precise and energetic."],
  ["type", "Type", "Text and captions", "A mustard A with glasses and a pencil. Meticulous."],
  ["motion", "Motion", "Animation and effects", "A cobalt ribbon. Expressive."],
  ["sound", "Sound", "Audio and beat sync", "A green waveform in headphones. Rhythmic."],
  ["lens", "Lens", "Look, camera and colour", "A purple aperture. Observant."],
  ["director", "Director", "Creative direction and style", "An ivory clapperboard with a bow tie. Thoughtful."],
] as const;
const states = ["idle", "thinking", "working", "analyzing", "waiting", "rendering", "success", "warning", "error", "confused", "sleeping", "celebrating"];
const screens = [
  ["marketing-1440", "Website", "Marketing website concept in the light theme"],
  ["desktop-1440", "Editor", "Desktop editor concept in the dark theme, with media library, preview, inspector and timeline"],
  ["portal-1440", "Portal", "Customer portal concept with sample data"],
  ["admin-1440", "Admin", "Admin console concept. Every figure in it is fictional sample data"],
  ["marketing-390", "Mobile", "Marketing website concept on a phone"],
] as const;

export function Crew() {
  const [who, setWho] = useState(0);
  const [state, setState] = useState("idle");
  const [id, name, craft, note] = crew[who];
  return (
    <div className="qc-demo">
      <div className="qc-picks" role="group" aria-label="Choose a specialist">
        {crew.map(([key, label], index) => <button key={key} type="button" aria-pressed={who === index} onClick={() => setWho(index)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${base}/mascots/${key}/idle.svg`} alt="" width={48} height={48} />{label}
        </button>)}
      </div>
      <div className="qc-stage">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={`${base}/mascots/${id}/${state}.svg`} />
          <img src={`${base}/mascots/${id}/animated-${state}.svg`} alt={`${name}, ${state}`} width={256} height={256} />
        </picture>
        <p><strong>{name}</strong> · {craft}<br />{note}</p>
      </div>
      <div className="qc-chips" role="group" aria-label="Choose an expression">
        {states.map((item) => <button key={item} type="button" aria-pressed={state === item} onClick={() => setState(item)}>{item}</button>)}
      </div>
    </div>
  );
}

export function Icons() {
  const [query, setQuery] = useState("");
  const found = icons.filter((name) => name.includes(query.trim().toLowerCase()));
  return (
    <div className="qc-demo">
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${icons.length} icons`} aria-label="Search QuickIcons" />
      <ul className="qc-icons">
        {found.map((name) => <li key={name}><svg width="24" height="24" aria-hidden="true"><use href={`${base}/quickicons.svg#qc-${name}`} /></svg><span>{name}</span></li>)}
      </ul>
      <p className="qc-stack" role="status">{found.length ? `${found.length} of ${icons.length} icons` : "No icon has that name."}</p>
    </div>
  );
}

export function Screens() {
  const [index, setIndex] = useState(0);
  const [file, , alt] = screens[index];
  return (
    <div className="qc-demo">
      <div className="qc-chips" role="group" aria-label="Choose a surface">
        {screens.map(([key, label], at) => <button key={key} type="button" aria-pressed={index === at} onClick={() => setIndex(at)}>{label}</button>)}
      </div>
      <figure className="qc-screen" data-phone={file === "marketing-390" || undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${base}/${file}.webp`} alt={alt} loading="lazy" width={file === "marketing-390" ? 390 : 1440} height={file === "marketing-390" ? 844 : 900} />
        <figcaption>{alt}. Design prototype, not a working product.</figcaption>
      </figure>
    </div>
  );
}
