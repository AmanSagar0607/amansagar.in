"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { agentAction } from "@/lib/agent-action";
import type { NavigationItem } from "@/lib/admin/site-settings";
import { TabIcon } from "./tab-icon";
import { StudioTools } from "./studio-tools";

const routes = [["/projects", "Projects", "products"], ["/designs", "Designs", "craft"], ["/writing", "Writing", "writing"], ["/about", "About", "about"]] as const;

/** Text tabs on inner pages; on the homepage only the tools, beside the wall's own tabs. */
export function StudioBar({ items, pathname, tools, year, stars }: { items: NavigationItem[]; pathname: string; tools: ReactNode; year?: number; stars?: number }) {
  const home = pathname === "/";
  const shown = routes.filter(([href]) => items.some((item) => item.href === href));
  return (
    <header className="studio-bar" data-home={home || undefined}>
      <div className="studio-bar-inner">
        {!home && (
          <nav aria-label="Primary navigation" className="studio-tabs">
            <Link href="/" className="studio-tab" {...agentAction("navigate", "Index", { href: "/" })}><TabIcon name="index" />Index</Link>
            {shown.map(([href, label, icon]) => (
              <Link key={href} href={href} className="studio-tab" {...agentAction("navigate", label, { href })}
                aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "true" : undefined}><TabIcon name={icon} />{label}</Link>
            ))}
          </nav>
        )}
        <StudioTools year={year} stars={stars}>{tools}</StudioTools>
      </div>
    </header>
  );
}
