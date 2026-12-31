/** Drawn for the two halves of the role: a pen curve for design, a box to ship for product. */
const sketches: Record<string, string[]> = {
  design: ["M6 36C18 6 40 44 56 12", "M50 8l8-5 4 7-8 5Z", "M3 34h7v6H3Z"],
  product: ["M14 18 32 9l18 9v18l-18 8-18-8Z", "M14 18l18 8 18-8M32 26v18", "M40 6l4-5M50 9l6-3"],
};

export function RoleLine({ role = "" }: { role?: string }) {
  return (
    <p className="studio-role">
      {role.split(/\b(Design|Product)\b/).map((part, index) => {
        const paths = sketches[part.toLowerCase()];
        return paths ? (
          <span key={index} className="studio-role-word" tabIndex={0}>
            {part}
            <svg viewBox="0 0 64 44" aria-hidden="true">{paths.map((d) => <path key={d} d={d} pathLength={1} />)}</svg>
          </span>
        ) : part;
      })}
    </p>
  );
}
