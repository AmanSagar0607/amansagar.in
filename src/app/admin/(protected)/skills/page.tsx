import { SkillsScreen } from "@/components/admin/skills-settings";
import { adminPageContext } from "@/lib/admin/admin-page-context";
import { seedSkills } from "@/lib/skills-data";

export default async function AdminSkillsPage() {
  const { service } = await adminPageContext();
  const snapshot = await service.readAdmin();
  return <SkillsScreen initial={snapshot.settings?.skills ?? seedSkills} />;
}
