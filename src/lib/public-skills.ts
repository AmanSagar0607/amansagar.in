import "server-only";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { seedSkills } from "@/lib/skills-data";
import { isPagePathVisible } from "@/lib/public-page-visibility";

export async function getPublicSkills() {
  const { skills, hiddenPages } = await getPublicSiteSettings();
  if (!isPagePathVisible("/skills", hiddenPages)) return [];
  return (skills ?? seedSkills).filter((skill) => skill.published)
    .sort((a, b) => a.position - b.position);
}
