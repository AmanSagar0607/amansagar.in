"use client";

import { studioFilterEvent } from "./work-wall";

const disciplines = [
  ["products", "Product engineering", "Idea to shipped product"],
  ["craft", "Design engineering", "Interfaces and motion in code"],
] as const;

/** The two sides of the work. Each one opens its tab on the wall. */
export function StudioDisciplines() {
  return (
    <ul className="studio-disciplines">
      {disciplines.map(([id, title, text]) => (
        <li key={id}>
          <button type="button" data-ui-sound="activate" onClick={() => {
            window.dispatchEvent(new CustomEvent(studioFilterEvent, { detail: id }));
            document.querySelector(".studio-work")?.scrollIntoView({ block: "start" });
          }}>
            <strong>{title}</strong><span>{text}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
