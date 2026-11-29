import { adminPageContext } from "@/lib/admin/admin-page-context";
import { listNotionJobs } from "@/lib/admin/notion-jobs";
import { JobsWorkspace } from "@/components/admin/jobs-workspace";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const { service } = await adminPageContext();
  await service.authorize();
  return <JobsWorkspace initial={await listNotionJobs()} />;
}
