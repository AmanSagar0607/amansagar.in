import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { SITE_URL } from "@/lib/site-url";

export const registrySources = [
  "aman-signature.tsx", "advertisement.tsx", "profile-status.tsx",
  "animated-handwriting.tsx", "portfolio-banner.tsx", "site-brand-mark.tsx",
  "insights-card.tsx", "bio-button.tsx", "metric-cards.tsx", "dashboard-cards.tsx",
  "feature-cards.tsx", "route-card.tsx", "ai-orb.tsx", "ui/code-block-command.tsx",
  "view-transition-loader.tsx", "topography-background.tsx",
] as const;

const publicSources = [
  ...registrySources.map((file) => `components/${file}`),
  "components/pixel-aman.tsx", "components/profile-hero-actions.tsx", "components/ui/cloud-banner-background.tsx", "components/ui/ridgeline-dither-footer.tsx", "components/ui/sand-leviathan.ts",
  "components/animation-controls.tsx", "components/step-player.tsx", "components/portfolio-illustration.tsx",
  "components/icons.ts", "components/brand-icons.tsx", "components/ui/select.tsx",
  "components/ui/popover.tsx", "components/ui/portal-theme.tsx", "components/ui/tabs.tsx",
  "components/ui/code-block.tsx", "components/ui/button.tsx", "components/ui/scroll-area.tsx",
  "components/ui/rare-toast.tsx",
  "components/ui/glass-surface.tsx", "components/liqui/tabs.tsx", "components/liqui/lens.tsx", "components/liqui/button.tsx",
  "lib/footer-worm.ts", "lib/profile-status.ts", "lib/sponsor-ad.ts", "lib/agent-action.ts",
];

export function registryFilename(source: string) {
  return `${basename(source, ".tsx")}.json`;
}

export async function getRegistryItem(filename: string) {
  const entry = registrySources.find((source) => registryFilename(source) === filename);
  if (!entry) return null;

  const dependencies = new Set<string>();
  const files = new Map<string, { path: string; type: "registry:component" | "registry:file"; content: string; target?: string }>();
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
      if (specifier === "@/lib/utils" || specifier.startsWith(".")) return match;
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

  if (files.has("components/pixel-aman.tsx")) {
    const stylesheet = "components/pixel-aman.module.css";
    files.set(stylesheet, { path: stylesheet, type: "registry:component", content: await readFile(join(process.cwd(), "src", stylesheet), "utf8") });
  }

  if (entry === "topography-background.tsx") {
    const path = "components/topography-background.module.css";
    files.set(path, { path, type: "registry:component", content: await readFile(join(process.cwd(), "src", path), "utf8") });
  }

  if (dependencies.has("@animate-ui/react")) {
    dependencies.delete("motion");
    dependencies.add("motion@^14.0.0");
    dependencies.add("radix-ui@^1.6.0");
  }

  if (entry === "view-transition-loader.tsx") {
    dependencies.add("lottie-react@3.1.2");
    dependencies.delete("lottie-react");
    const stylesheet = "components/view-transition-loader.module.css";
    files.set(stylesheet, { path: stylesheet, type: "registry:component", content: await readFile(join(process.cwd(), "src", stylesheet), "utf8") });
    for (const direction of ["human-to-machine", "machine-to-human"]) {
      const path = `public/lottie/${direction}.json`;
      files.set(path, { path, target: path, type: "registry:file", content: await readFile(join(process.cwd(), path), "utf8") });
    }
  }

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: filename.slice(0, -5),
    type: "registry:component",
    ...(entry === "ai-orb.tsx" ? {
      title: "AI Orb",
      description: "Animated canvas orb with idle, listening and speaking states.",
      author: "Aman Sagar",
      docs: `See ${SITE_URL}/components/ai-orb. The component uses Tailwind CSS v4 and the shadcn cn helper from @/lib/utils.`,
    } : {}),
    dependencies: [...dependencies].sort(),
    files: [...files.values()],
  };
}
