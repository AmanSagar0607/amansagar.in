export type TabIconName = "index" | "products" | "craft" | "writing" | "photos" | "about";

const paths: Record<TabIconName, string[]> = {
  index: ["M4 6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4H4Z", "M14 4h4a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-4Z", "M4 14h6v6H6a2 2 0 0 1-2-2Z", "M14 14h6v4a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2Z"],
  products: ["M12 3.5 20 8v8l-8 4.5L4 16V8Z", "M4 8l8 4.5L20 8", "M12 12.5v8"],
  craft: ["M4 20c3 .5 5-.5 5-3a2.5 2.5 0 0 0-5 0c0 1.500-.5 2.500 0 3Z", "M8.500 14.500 18 4.500a1.800 1.800 0 0 1 2.500 2.500l-10 9.500", "M13 9.800l2.500 2.500"],
  writing: ["M6 4h9l4 4v12H6Z", "M9.500 11.500H15", "M9.500 15.500h3.500"],
  photos: ["M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z", "m4.500 17 5-5 4 4 2.500-2.500 4 4", "M15.500 8.700v.1"],
  about: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4.500 20c.5-4 3.500-5.500 7.500-5.500s7 1.500 7.500 5.500"],
};

/** Each stroke redraws in turn when its tab is hovered, focused or selected. */
export function TabIcon({ name }: { name: TabIconName }) {
  return (
    <svg className="studio-tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name].map((d, index) => <path key={d} d={d} pathLength={1} style={{ animationDelay: `${index * 70}ms` }} />)}
    </svg>
  );
}
