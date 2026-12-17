import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectsPage from "@/app/projects/page";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

export const metadata: Metadata = {
  title: "Projects",
  description: "Software, AI tools, and product systems I’ve built.",
  alternates: { canonical: "/designs/projects" },
};

export default async function DesignProjectsPage() {
  if (!await isPublicPageVisible("/designs")) notFound();
  return <ProjectsPage />;
}
