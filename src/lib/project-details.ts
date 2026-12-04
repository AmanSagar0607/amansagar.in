import type { Project } from "@/types/project";

// Copy sources: docs/zappa-crawler.md, src/app/layout.tsx, and
// src/content/posts/why-ai-agents-need-persistent-memory.mdx.
const details = {
  zappa: {
    heading: "Zappa: Privacy-First Web Analytics by Aman Sagar",
    description: "Zappa: Privacy-First Web Analytics by Aman Sagar, with browser analytics and server-side AI crawler telemetry integrated into this portfolio.",
    overview: "Zappa is the analytics product integrated into Aman Sagar's portfolio. This site uses its Next.js browser analytics component alongside a separate server-side collector for AI crawler requests. The two integration points serve different purposes: the browser component runs in the page, while the crawler collector can observe eligible requests from clients that do not execute JavaScript. The portfolio's integration documentation explains how the crawler collector recognizes crawler-like User-Agent values in Next.js middleware and forwards telemetry without delaying the page response. Crawler collection uses a project identifier and a private crawler key. The collector endpoint is fixed in server code, and the private key is kept out of the browser integration. The documentation also describes checking whether credentials are configured and confirming that records appear after a recognized crawler requests a production page. These implementation details show how the portfolio connects browser analytics and crawler visibility through Zappa. The repository documents browser-side and server-side integration separately, including configuration and checks for production crawler delivery.",
  },
  truememory: {
    heading: "TrueMemory: Persistent Memory Infrastructure for AI Agents by Aman Sagar",
    description: "TrueMemory: Persistent Memory Infrastructure for AI Agents by Aman Sagar, formerly Context-OS, exploring memory, retrieval, search, crawl, and knowledge workflows.",
    overview: "TrueMemory, previously called Context-OS, is Aman Sagar's open-source exploration of persistent memory infrastructure for AI agents. The accompanying engineering article describes a recurring problem: an agent can retrieve information during one interaction yet lose the continuity needed to resume a task in a later session. The project approaches memory as infrastructure across ingestion, processing, storage, retrieval, and the agent interface. Its design distinguishes short-term session context, longer-term user preferences, task history, and reusable knowledge. Information can enter through interactions, documents, notes, crawled pages, and other knowledge sources. The article discusses preparing that input, storing different forms of context, and selecting what should return to the agent. Retrieval considers semantic similarity, metadata, task relevance, recency, and user context. The emphasis is on choosing useful context rather than returning every stored item. This portfolio links the existing Context-OS repository and the original persistent-memory article so readers can examine the project's background and design decisions. The original article retains its historical project name, with a visible note explaining the change to TrueMemory.",
  },
} as const;

export function projectDetail(project: Project) {
  const identity = `${project.slug ?? ""} ${project.title}`.toLowerCase();
  const key = /\bzappa\b/.test(identity) ? "zappa"
    : /truememory|true memory|context-os/.test(identity) ? "truememory" : undefined;
  return key ? { slug: key, ...details[key] } : undefined;
}

export function withProjectDetail(project: Project): Project {
  const detail = projectDetail(project);
  return detail ? { ...project, slug: detail.slug, overview: detail.overview } : project;
}

/** Local-only public fallbacks; never import undated records into the CMS. */
export const repositoryProjectFallbacks: Project[] = [
  {
    title: "Zappa - Privacy First Web Analytics",
    slug: "zappa",
    description: "Privacy-first web analytics by Aman Sagar, integrated into this portfolio with browser analytics and AI crawler telemetry.",
    // TODO: Supply a project screenshot, actual publication date, and confirmed live/repository URL.
    src: "",
    date: "",
    link: "",
    technologies: [{ name: "Next.js", category: "frontend" }, { name: "React", category: "frontend" }, { name: "TypeScript", category: "frontend" }],
    overview: "",
    pinned: true,
  },
  {
    title: "TrueMemory",
    slug: "truememory",
    description: "Persistent memory infrastructure for AI agents by Aman Sagar, previously called Context-OS.",
    // TODO: Supply a project screenshot, actual publication date and confirmed stack.
    src: "",
    date: "",
    link: "https://github.com/AmanSagar0607/Context-OS",
    githubUrl: "https://github.com/AmanSagar0607/Context-OS",
    technologies: [],
    overview: "",
    pinned: true,
  },
];
