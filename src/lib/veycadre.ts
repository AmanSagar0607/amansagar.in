import { getMediaSize } from "@/lib/media-size";
import { resized } from "@/lib/photo-gallery";
import type { Project } from "@/types/project";

const storage = "https://res.cloudinary.com/dl7zgwx4o/video/upload";
const launch = "v1798902498/Aman-Portfolio-Video/cce0cd7e-af66-4126-b879-49667d9fcbee";
const intro = "v1798895933/Aman-Portfolio-Video/438e88eb-fd7c-4315-aa38-269a172963ff";

/** The brand films live in the admin media library. Deleting them there removes them from the site. */
const launchFilm = { url: `${storage}/${launch}.mp4`, still: "so_28.8" };
export const veycadreIntro = {
  src: `${storage}/w_960,c_limit,q_auto:good/${intro}.mp4`,
  poster: `${storage}/so_5.2,w_960,c_limit,q_auto/${intro}.jpg`,
};

const introFilm = { url: `${storage}/${intro}.mp4`, still: "so_5.2" };

/** The film chosen in the admin, or the launch film, with its own shape. */
export async function getVeycadreFilm(chosen?: { url: string }) {
  const { url, still } = [launchFilm, introFilm].find((film) => film.url === chosen?.url) ?? (chosen ? { url: chosen.url, still: "so_50p" } : launchFilm);
  const { width = 1920, height = 1080 } = await getMediaSize(url);
  return {
    width, height, isIntro: url === introFilm.url,
    src: resized(url, "w_1280,c_limit,q_auto:good").replace(/\.\w+$/, ".mp4"),
    poster: resized(url, `${still},w_1280,c_limit,q_auto:good`).replace(/\.\w+$/, ".jpg"),
  };
}

/** Veycadre is proprietary and not in the CMS yet, so its listing lives here. No repository link on purpose. */
export const veycadre: Project = {
  slug: "veycadre",
  pinned: true,
  title: "Veycadre",
  description: "A local-first AI creative production studio built around professional editing, creative taste and persistent learning.",
  src: "/projects/veycadre/cover.webp",
  link: "/projects/veycadre",
  date: "2026-12-31",
  technologies: [
    { name: "Rust", category: "backend" }, { name: "Tauri", category: "frontend" }, { name: "React", category: "frontend" },
    { name: "TypeScript", category: "frontend" }, { name: "Model Context Protocol", category: "other" }, { name: "FFmpeg", category: "other" },
    { name: "SQLite", category: "database" }, { name: "Next.js", category: "frontend" }, { name: "PostgreSQL", category: "database" },
  ],
  overview: "Veycadre is a proprietary, local-first AI creative production studio, currently being built. Brand assets, specifications and design prototypes exist; the production editing engine is not yet verified.",
};
