"use client";

import { useState } from "react";
import icons from "@/lib/veycadre-icons.json";

const base = "/projects/veycadre";
const crew = [
  ["cut", "Cut", "Editing and sequence", "Split red frames. Precise and energetic."],
  ["type", "Type", "Text and captions", "A mustard A with glasses and a pencil. Meticulous."],
  ["motion", "Motion", "Animation and effects", "A cobalt ribbon. Expressive."],
  ["sound", "Sound", "Audio and beat sync", "A green waveform in headphones. Rhythmic."],
  ["lens", "Lens", "Look, camera and colour", "A purple aperture. Observant."],
  ["director", "Director", "Creative direction and style", "An ivory clapperboard with a bow tie. Thoughtful."],
] as const;
const states = ["idle", "thinking", "working", "analyzing", "waiting", "rendering", "success", "warning", "error", "confused", "sleeping", "celebrating"];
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
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${icons.length} icons`} aria-label="Search the icon set" />
      <ul className="qc-icons">
        {found.map((name) => <li key={name}><svg width="24" height="24" aria-hidden="true"><use href={`${base}/icons.svg#qc-${name}`} /></svg><span>{name}</span></li>)}
      </ul>
      <p className="qc-stack" role="status">{found.length ? `${found.length} of ${icons.length} icons` : "No icon has that name."}</p>
    </div>
  );
}
