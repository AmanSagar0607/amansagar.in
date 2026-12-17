"use client";
import { usePathname } from "next/navigation";
import { BackToTop } from "@/components/back-to-top";
import { SiteBackLink } from "@/components/site-back-link";
import { AgentPageFallback, AgentReadableProvider, type AgentPageFallbackData } from "@/components/agent-readable";

/** Keep portfolio navigation and footer outside the private admin workspace. */
export function SiteChrome({
  children,
  header,
  sponsor,
  footer,
  initialView,
  agentDocument,
  showBackLink = true,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  sponsor?: React.ReactNode;
  footer: React.ReactNode;
  initialView?: "human" | "machine";
  agentDocument?: AgentPageFallbackData;
  showBackLink?: boolean;
}) {
  const pathname = usePathname();
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (admin) return children;
  return (
    <AgentReadableProvider initialView={initialView}>
      {header}
      {sponsor}
      {showBackLink && <SiteBackLink pathname={pathname} />}
      <AgentPageFallback path={pathname} initial={agentDocument}>{children}</AgentPageFallback>
      {footer}
      <BackToTop key={pathname} />
    </AgentReadableProvider>
  );
}
