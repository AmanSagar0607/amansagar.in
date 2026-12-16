import { Bookmark, Check } from "@/components/icons";
import type { NotepadSettings } from "@/lib/notepad";

// Adapted from OpenSourceUI's NotepadCard. Copyright (c) 2026 Bidyut Kundu.
// See opensourceui.LICENSE.
export function NotepadCard({ title, note, author, checklist, compact = false }: NotepadSettings & { compact?: boolean }) {
  const paper = "relative block w-full border border-amber-200 bg-[#fffdf0] text-[#4d4630] shadow-[3px_3px_0_#e6e2bc] dark:border-[#564b2d] dark:bg-[#252013] dark:text-[#eee0b8] dark:shadow-[3px_3px_0_#564b2d]";
  if (compact) return (
    <span aria-hidden="true" className={`${paper} p-2 text-left`}>
      <Bookmark className="absolute top-2 right-2 size-3 text-amber-700 dark:text-amber-300" />
      <span className="block truncate border-b border-amber-700/20 pr-5 pb-1.5 font-mono text-[9px] tracking-wider uppercase">{title}</span>
      {note && <span className="mt-2 line-clamp-3 font-serif text-xs break-words italic">{note}</span>}
    </span>
  );
  return (
    <div data-slot="notepad-card" className={`${paper} p-5 sm:p-6`}>
      <Bookmark aria-hidden="true" className="absolute top-5 right-5 size-4 text-amber-700 dark:text-amber-300" />
      <h3 className="wrap-break-word border-b border-amber-700/20 pr-5 pb-1.5 font-mono text-xs tracking-wider uppercase">{title}</h3>
      {note && <p className="mt-4 font-serif text-lg leading-relaxed break-words whitespace-pre-wrap italic">{note}</p>}
      {author && <p className="mt-3 text-right text-sm">— {author}</p>}
      {checklist.length > 0 && (
        <ul className="mt-5 space-y-2 text-sm">
          {checklist.map(({ text, done }, index) => (
            <li key={`${index}-${text}`} className="flex items-start gap-2">
              <span className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-xs border border-current/50" aria-hidden="true">
                {done && <Check className="size-3" />}
              </span>
              <span className={`min-w-0 break-words ${done ? "line-through" : ""}`}>
                <span className="sr-only">{done ? "Completed: " : "Open: "}</span>{text}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
