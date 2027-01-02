import { veycadreFilm } from "./veycadre";

/**
 * Where each project sits in the studio design. Titles, descriptions and links of CMS projects still come from the CMS;
 * this file only decides size, label and artwork. Projects not named here go to the archive and keep their pages.
 */
export type Placement = { tier: "flagship" | "product" | "craft"; label: string; image?: string; imageDark?: string; building?: boolean; film?: { src: string; poster: string } };

const art = (name: string) => ({ image: `/studio/${name}-light.webp`, imageDark: `/studio/${name}-dark.webp` });

export const placements: Record<string, Placement> = {
  veycadre: { tier: "flagship", label: "AI creative production studio", building: true, image: "/projects/veycadre/cover.webp", film: { src: veycadreFilm.small, poster: veycadreFilm.poster } },
  zappa: { tier: "product", label: "Web analytics", ...art("zappa") },
  truememory: { tier: "product", label: "Applied AI", ...art("truememory") },
};

/** Public repositories that have no CMS entry yet. */
export const studioProjects: (Placement & { slug: string; title: string; text: string; href: string; site?: string; source: string; year: number })[] = [
  {
    slug: "knockmail", building: true, tier: "product", label: "Developer tool", title: "KnockMail", year: 2026, ...art("knockmail"),
    text: "Open-source tool for finding published work emails and checking their source. Self-hosted, in active development.",
    href: "https://github.com/AmanSagar0607/knockmail", source: "https://github.com/AmanSagar0607/knockmail",
  },
  {
    slug: "pixel-ui", tier: "craft", label: "Component library", title: "Pixel UI", year: 2026, ...art("pixel-ui"),
    text: "Interface parts for AI agents, such as plans, tool calls and approvals, that you copy into your own app.",
    href: "https://pixel.amansagar.in", site: "https://pixel.amansagar.in", source: "https://github.com/amansagarlabs/pixel-ui",
  },
  {
    slug: "firstlook", tier: "craft", label: "Dashboard study", title: "Firstlook", year: 2026, ...art("firstlook"),
    text: "An operations dashboard that compares service periods and shows where its historical data is missing.",
    href: "https://firstlook.amansagar0307.workers.dev", site: "https://firstlook.amansagar0307.workers.dev", source: "https://github.com/AmanSagar0607/firstlook",
  },
];
