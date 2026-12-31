import type { Project } from "@/types/project";

/** QuickCut is proprietary and not in the CMS yet, so its listing lives here. No repository link on purpose. */
export const quickCut: Project = {
  slug: "quickcut",
  pinned: true,
  title: "QuickCut",
  description: "Your AI. An entire film crew. A local-first AI video editing studio, in development.",
  src: "/projects/quickcut/cover.webp",
  link: "/projects/quickcut",
  date: "2026-12-31",
  technologies: [
    { name: "Rust", category: "backend" }, { name: "Tauri", category: "frontend" }, { name: "React", category: "frontend" },
    { name: "TypeScript", category: "frontend" }, { name: "Model Context Protocol", category: "other" }, { name: "FFmpeg", category: "other" },
    { name: "SQLite", category: "database" }, { name: "Next.js", category: "frontend" }, { name: "PostgreSQL", category: "database" },
  ],
  overview: "QuickCut is a proprietary, local-first AI video production and editing studio in development. Brand assets, specifications and design prototypes exist; the production editing engine is not yet verified.",
};
