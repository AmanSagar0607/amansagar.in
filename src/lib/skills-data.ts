import importedSkills from "./skills-seed.json";
import type { ManagedSkill } from "./skill-validation";

export type { ManagedSkill } from "./skill-validation";
export const seedSkills: ManagedSkill[] = importedSkills;
