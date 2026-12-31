import { Caveat } from "next/font/google";

export const handwriting = Caveat({ subsets: ["latin"], weight: "500" });

export function SectionNote({ children }: { children: React.ReactNode }) {
  return (
    <aside className={`section-note ${handwriting.className}`}>
      <span>{children}</span>
      <svg width="42" height="35" viewBox="0 0 42 35" fill="none" aria-hidden="true">
        <path d="M30 2C35 18 23 24 8 27M8 27L17 19M8 27L21 30" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </aside>
  );
}
