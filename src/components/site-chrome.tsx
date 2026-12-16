"use client";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { BackToTop } from "@/components/back-to-top";
import { SiteBreadcrumb } from "@/components/site-breadcrumb";
import { AgentPageFallback, AgentReadableProvider, AgentViewSwitch, type AgentPageFallbackData } from "@/components/agent-readable";

/** Keep portfolio navigation and footer outside the private admin workspace. */
export function SiteChrome({
  children,
  header,
  dock,
  sponsor,
  footer,
  initialView,
  agentDocument,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  dock: React.ReactNode;
  sponsor?: React.ReactNode;
  footer: React.ReactNode;
  initialView?: "human" | "machine";
  agentDocument?: AgentPageFallbackData;
}) {
  const pathname = usePathname();
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (admin) return children;
  return (
    <AgentReadableProvider initialView={initialView}>
      {header}
      <div className="view-container flex justify-end px-4 py-1.5 xl:hidden">
        <AgentViewSwitch />
      </div>
      {dock}
      <Fragment key={pathname}>{sponsor}</Fragment>
      <SiteBreadcrumb pathname={pathname} />
      <AgentPageFallback path={pathname} initial={agentDocument}>{children}</AgentPageFallback>
      {footer}
      <BackToTop key={pathname} />
    </AgentReadableProvider>
  );
}
