import type { CSSProperties } from "react";

const petals = (count: number) => Array.from({ length: count }, (_, i) => i * 360 / count);
/** Marigolds along the string: where each hangs, its size and which of the two colours it is. */
const marigolds = [[6, 9, 6.5, 0], [19, 20, 7, 1], [34, 27, 7.6, 0], [50, 29.5, 8.2, 1], [66, 27, 7.6, 0], [81, 20, 7, 1], [94, 9, 6.5, 0]];
const leaves = [[12.5, 15], [26.5, 24.5], [42, 29], [58, 29], [73.5, 24.5], [87.5, 15]];

/** A garland of marigolds and mango leaves, hung from the word as over a doorway. */
function Garland() {
  return <svg className="role-art role-garland" viewBox="0 0 100 56" aria-hidden="true">
    <path className="role-string" pathLength="1" d="M2 1C14 38 86 38 98 1" />
    {leaves.map(([x, y], i) => <g key={x} className="role-part" style={{ "--wait": `${120 + i * 40}ms` } as CSSProperties}>
      <path fill={i % 2 ? "#4f8038" : "#64994a"} d={`M${x} ${y}c5 5 5 13 0 20c-5-7-5-15 0-20Z`} /><path stroke="#31561f" strokeWidth=".6" d={`M${x} ${y + 2}v15`} /></g>)}
    {marigolds.map(([x, y, size, dark], i) => <g key={x} className="role-part" style={{ "--wait": `${200 + i * 45}ms` } as CSSProperties}>
      <g transform={`translate(${x} ${y}) scale(${size / 8})`}>
        <circle r="6.6" fill={dark ? "#c9540d" : "#d9880c"} />
        {petals(12).map((turn) => <circle key={turn} cx="5.9" r="2.1" fill={dark ? "#ef7a1a" : "#f8b522"} transform={`rotate(${turn})`} />)}
        {petals(8).map((turn) => <circle key={turn} cx="3.1" r="1.9" fill={dark ? "#ff9538" : "#ffcd48"} transform={`rotate(${turn + 20})`} />)}
        <circle r="1.9" fill={dark ? "#d9640f" : "#e99b12"} />
      </g></g>)}
  </svg>;
}

/** A crate let down on a rope, with a sunflower already out of it. */
function Crate() {
  return <svg className="role-art role-crate" viewBox="0 0 76 78" aria-hidden="true">
    <g className="role-drop">
      <path stroke="#a78352" strokeWidth="1.6" d="M38 0v14M38 14 15 38M38 14l23 24" />
      <circle cx="38" cy="14" r="2.4" fill="#8c6a3c" />
      <g className="role-bloom"><path stroke="#4f7a35" strokeWidth="2" d="M38 46c1-6-1-9 0-14" />
        {petals(12).map((turn) => <ellipse key={turn} cx="38" cy="24" rx="2.1" ry="4.4" fill="#f5b417" stroke="#d98b0c" strokeWidth=".4" transform={`rotate(${turn} 38 30)`} />)}
        <circle cx="38" cy="30" r="4.4" fill="#4a2a12" /><circle cx="38" cy="30" r="2" fill="#8a5423" /></g>
      <path fill="#7d5729" d="M14 38 24 33h28l10 5Z" />
      <path fill="#c6935031" d="M14 38h48v36H14Z" />
      {[38, 50, 62].map((y, i) => <rect key={y} x="14" y={y} width="48" height="11" rx="1" fill={["#c99852", "#bd8b46", "#b07e3b"][i]} />)}
      {[[14, 38], [55, 38]].map(([x, y]) => <rect key={x} x={x} y={y} width="7" height="35" rx="1" fill="#96692f" />)}
      <path stroke="#96692f" strokeWidth="5" d="M21 69 55 43" />
      {[[17.5, 42], [17.5, 69], [58.5, 42], [58.5, 69]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1" fill="#4f3615" />)}
    </g>
  </svg>;
}

const art: Record<string, () => React.JSX.Element> = { design: Garland, product: Crate };

export function RoleLine({ role = "" }: { role?: string }) {
  return (
    <p className="studio-role">
      {role.split(/\b(Design|Product)\b/).map((part, index) => {
        const Art = art[part.toLowerCase()];
        return Art ? <span key={index} className="studio-role-word" data-word={part.toLowerCase()} tabIndex={0}>{part}<Art /></span> : part;
      })}
    </p>
  );
}
