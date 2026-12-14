import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { SITE_URL } from "@/lib/site-url";

export const registrySources = [
  "aman-signature.tsx", "advertisement.tsx", "profile-status.tsx",
  "animated-handwriting.tsx", "portfolio-banner.tsx", "site-brand-mark.tsx",
  "insights-card.tsx", "bio-button.tsx", "metric-cards.tsx", "dashboard-cards.tsx",
  "feature-cards.tsx", "route-card.tsx", "ai-orb.tsx", "ui/code-block-command.tsx",
] as const;

const publicSources = [
  ...registrySources.map((file) => `components/${file}`),
  "components/animation-controls.tsx", "components/step-player.tsx", "components/portfolio-illustration.tsx",
  "components/icons.ts", "components/brand-icons.tsx", "components/ui/select.tsx",
  "components/ui/popover.tsx", "components/ui/portal-theme.tsx", "components/ui/tabs.tsx",
  "components/ui/code-block.tsx", "components/ui/button.tsx", "components/ui/scroll-area.tsx",
  "lib/profile-status.ts", "lib/sponsor-ad.ts", "lib/agent-action.ts",
];

export function registryFilename(source: string) {
  return `${basename(source, ".tsx")}.json`;
}

export async function getRegistryItem(filename: string) {
  const entry = registrySources.find((source) => registryFilename(source) === filename);
  if (!entry) return null;

  const dependencies = new Set<string>();
  const files = new Map<string, { path: string; type: "registry:component"; content: string }>();
  const pending = new Set([`components/${entry}`]);

  const installedName = (source: string) => {
    const name = basename(source);
    return source === `components/${entry}` || registrySources.some((file) => source === `components/${file}`)
      ? name
      : `aman-registry-${name}`;
  };

  for (const source of pending) {
    let content = await readFile(join(process.cwd(), "src", source), "utf8");
    content = content.replace(/(\bfrom\s+)(["'])([^"']+)\2/g, (match, prefix: string, quote: string, specifier: string) => {
      if (specifier === "@/lib/utils") return match;
      if (specifier.startsWith("@/")) {
        const target = publicSources.find((file) => file.replace(/\.tsx?$/, "") === specifier.slice(2));
        if (!target) throw new Error(`Unlisted registry import ${specifier} in ${source}`);
        pending.add(target);
        return `${prefix}${quote}./${installedName(target).replace(/\.tsx?$/, "")}${quote}`;
      }
      const packageName = specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
      if (!["react", "react-dom", "next"].includes(packageName)) dependencies.add(packageName);
      return match;
    });
    if (source === "components/site-brand-mark.tsx") {
      content = content.replaceAll("`/brand-", `\`${SITE_URL}/brand-`);
    }
    files.set(source, { path: `components/${installedName(source)}`, type: "registry:component", content });
  }

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: filename.slice(0, -5),
    type: "registry:component",
    ...(entry === "ai-orb.tsx" ? {
      title: "AI Orb",
      description: "Animated canvas orb with idle, listening and speaking states.",
      author: "Aman Sagar",
      docs: `See ${SITE_URL}/components#ai-orb. The component uses Tailwind CSS v4 and the shadcn cn helper from @/lib/utils.`,
    } : {}),
    dependencies: [...dependencies].sort(),
    files: [...files.values()],
  };
}
