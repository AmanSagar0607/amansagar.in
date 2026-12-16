import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { seedSkills } from "@/lib/skills-data";
import { isPagePathVisible } from "@/lib/public-page-visibility";

export async function getPublicSkills() {
  const { skills, hiddenPages } = await getPublicSiteSettings();
  if (!isPagePathVisible("/skills", hiddenPages)) return [];
  const guide = {
    slug: "aman-resume-skills",
    title: "Aman Sagar’s resume skills",
    description: "My engineering skills, project examples, and a Markdown guide for tailoring applications with AI.",
    markdown: await readFile(join(process.cwd(), "Aman_Resume_Skills.md"), "utf8"),
    position: 0, published: true, installCommand: "", sourceUrl: "",
  };
  const published = (skills ?? seedSkills).filter((skill) => skill.published && skill.slug !== guide.slug)
    .sort((a, b) => a.position - b.position);
  return [guide, ...published];
}
