/** The GitHub activity game at /garden is hidden. Set to true to bring back its page and homepage link. */
export const showGardenWalk = false;

/** The studio introduction until it is edited in the CMS. Employment titles live in the experience section. */
export const studioCopy = {
  studioRole: "Design & Product Engineer",
  studioIntro: "I build software, explore interfaces and turn ideas into useful products.",
  studioBuilding: "privacy-first analytics for the web",
};

/** How each featured project reads under the homepage switch, keyed by slug. */
export const projectViews: Record<string, { product: string; design: string }> = {
  quickcut: { product: "In development: a local-first editor that AI assistants drive through MCP.", design: "A brand, a crew of six specialists and an editor, designed together." },
  zappa: { product: "Tracks visitors and AI referrals: collector, dashboard and release.", design: "A dashboard you can read at a glance, with a direct landing page." },
  truememory: { product: "Memory, retrieval and search services that keep context across sessions.", design: "A workspace that shows what was remembered and where it came from." },
  knockmail: { product: "Open source and self-hosted, in active development.", design: "A short path from a job post to a sourced contact." },
};
