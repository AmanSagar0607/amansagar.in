/** Small pictures made of dots, like the footer. "#" takes the text colour, "o" the accent. */
const pictures = {
  resume: ["..#######..", "..#.....#..", "..#.oo..#..", "..#.oo..#..", "..#.....#..", "..#.###.#..", "..#.....#..", "..#.###.#..", "..#.....#..", "..#######.."],
  cover: ["###########", "#.........#", "#.oo......#", "#.oo...#..#", "#.....###.#", "#.#..######", "###########", "...........", "ooooooo....", "...........", "oooo......."],
  design: ["ooo........", "o.o........", "ooo........", "...#.......", "....#......", ".....#.....", "......#....", ".......#...", "........ooo", "........o.o", "........ooo"],
  engineer: ["......o....", "..#...o.#..", ".#...o...#.", "#....o....#", "#....o....#", ".#..o....#.", "..#.o...#..", "....o......"],
  debug: ["..#.....#..", "...#...#...", "...ooooo...", "#.ooooooo.#", ".#oo#o#oo#.", "..ooooooo..", "###oo#oo###", "..ooooooo..", ".#oo#o#oo#.", "#..ooooo..#"],
  team: ["....ooo....", "....ooo....", "....ooo....", ".....#.....", ".#########.", ".#...#...#.", ".#...#...#.", "ooo.ooo.ooo", "ooo.ooo.ooo", "ooo.ooo.ooo"],
  checklist: ["...o.......", "o.o..######", ".o.........", "...........", "...o.......", "o.o..######", ".o.........", "...........", "...........", "###..######"],
  data: ["...#####...", ".##.....##.", ".#.......#.", ".###...###.", ".#.#####.#.", ".#.......#.", ".#o.....o#.", ".#.ooooo.#.", ".#.......#.", ".##.....##.", "...#####..."],
  security: [".....#.....", "..###.###..", ".#.......#.", ".#......o#.", ".#.....o.#.", ".#.o..o..#.", ".#..oo...#.", "..#.....#..", "...##.##...", ".....#....."],
  release: [".....#.....", "....#.#....", "...#...#...", "...#.o.#...", "...#...#...", "..##...##..", ".#.#...#.#.", ".#.#####.#.", "....o.o....", ".....o....."],
  sunflower: ["....ooo....", "..oo...oo..", "..o.###.o..", "oo.#####.oo", "oo.#####.oo", "oo.#####.oo", "..o.###.o..", "..oo...oo..", "....ooo....", ".....#.....", ".....##...."],
  close: ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
  minimize: [".......", ".......", ".......", "#######", ".......", ".......", "......."],
  expand: ["###.###", "#.....#", "#.....#", ".......", "#.....#", "#.....#", "###.###"],
  restore: ["..#.#..", "..#.#..", "###.###", ".......", "###.###", "..#.#..", "..#.#.."],
} satisfies Record<string, string[]>;

export type DotPicture = keyof typeof pictures;

export function DotIcon({ name, className }: { name: DotPicture; className?: string }) {
  const rows = pictures[name];
  const [width, height] = [rows[0].length, rows.length];
  const size = Math.max(width, height);
  return (
    <svg className={`dot-icon${className ? ` ${className}` : ""}`} viewBox={`${(width - size) / 2} ${(height - size) / 2} ${size} ${size}`} aria-hidden="true">
      {(["#", "o"] as const).map((ink) => (
        <path key={ink} data-ink={ink === "o" ? "accent" : undefined} d={rows.flatMap((row, y) => [...row].flatMap((dot, x) =>
          (dot === ink ? [`M${x + 0.08} ${y + 0.5}a.42.42 0 1 0 .84 0a.42.42 0 1 0-.84 0`] : []))).join("")} />
      ))}
    </svg>
  );
}

const skillPictures: [RegExp, DotPicture][] = [
  [/resume/, "resume"], [/cover|blog|writing/, "cover"], [/design/, "design"], [/debug|bug/, "debug"], [/orchestrat|team/, "team"],
  [/security/, "security"], [/requirement|plan/, "checklist"], [/data|backend/, "data"], [/release|launch|deploy/, "release"], [/engineer|code/, "engineer"],
];

/** Picks a picture from what the skill is about, so a new one added in the admin gets a fitting icon too. */
export function SkillIcon({ slug }: { slug: string }) {
  return <DotIcon name={skillPictures.find(([about]) => about.test(slug))?.[1] ?? "sunflower"} />;
}
