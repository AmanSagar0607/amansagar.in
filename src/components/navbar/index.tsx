"use client";

import { AgentViewSwitch } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandMenu } from "@/components/command-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { SiteBrandMark } from "@/components/site-brand-mark";
import { NewBadge } from "@/components/navbar/new-badge";
import { IconArrowUpRight, IconBrandGithub } from "@/components/icons";
import { ChevronDown } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { NavigationItem } from "@/lib/admin/site-settings";

export const Navbar = ({
  items,
  externalLinks,
  hiddenPages,
}: {
  items: NavigationItem[];
  externalLinks: { github: string; x: string; resume: string };
  hiddenPages?: string[];
}) => {
  const pathname = usePathname();
  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    const route = href.split(/[?#]/, 1)[0];
    return route === "/" ? pathname === "/" : pathname === route || pathname.startsWith(`${route}/`);
  };

  const scrollToAnchor = (href: string) => {
    const id = href.split("#")[1];
    if (!id) return false;

    const element = document.getElementById(id);
    if (!element) return false;

    element.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
    return true;
  };

  const renderItem = (item: NavigationItem, className: string) => {
    const active = isActive(item.href);
    if (item.href.startsWith("/#")) {
      return (
        <a
          key={item.id}
          href={item.href}
          className={className}
          aria-current={active ? "page" : undefined}
          onClick={(event) => {
            event.preventDefault();
            if (pathname === "/" && scrollToAnchor(item.href)) return;
            window.location.href = item.href;
          }}
        >
          {item.label}
        </a>
      );
    }
    const external = item.external === true || !item.href.startsWith("/");
    if (external) {
      return (
        <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" className={className} {...agentAction("open-link", item.label, { href: item.href })}>
          {item.label}
          <IconArrowUpRight className="text-muted-foreground h-3.5 w-3.5" />
        </a>
      );
    }
    return (
      <Link
        key={item.id}
        href={item.href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={cn(className, item.href === "/components" && "gap-1.5")}
        aria-current={active ? "page" : undefined}
        {...agentAction("navigate", item.label, { href: item.href })}
      >
        {item.label}
        {item.href === "/components" && <NewBadge />}
        {external ? <IconArrowUpRight className="text-muted-foreground h-3.5 w-3.5" /> : null}
      </Link>
    );
  };

  const primaryItems = items.filter((item) => item.desktop && item.placement === "primary");
  const moreItems = items.filter((item) => item.desktop && item.placement === "more");

  return (
    <header className="site-header animate-slide-in slide-in-from-top-10 sticky top-0 z-50 hidden xl:block">
      <div className="site-header-shell">
        <nav className="site-nav" aria-label="Primary navigation">
          <Link href="/" {...agentAction("navigate", "Home", { href: "/" })} aria-current={pathname === "/" ? "page" : undefined} className="site-nav-link shrink-0 gap-2">
            <SiteBrandMark />
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-foreground/10" />
          </Link>
          {primaryItems.map((item) => renderItem(item, cn("site-nav-link", isActive(item.href) ? "text-foreground" : "text-muted-foreground")))}

          {moreItems.length > 0 && <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                className="site-more-trigger"
                {...agentAction("open-navigation", "More navigation options")}
              >
                more
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={10}
              className="border-border bg-card min-w-44 rounded-2xl border p-2 shadow-sm"
            >
              {moreItems.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  asChild
                  className="rounded-xl px-3 py-2 text-sm"
                >
                  {renderItem(item, "text-foreground flex w-full items-center justify-between gap-3")}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>}
        </nav>

        <div className="site-header-actions" aria-label="Header actions">
          <AgentViewSwitch />
          <CommandMenu triggerClassName="site-action-button site-search-button" hideLabel externalLinks={externalLinks} hiddenPages={hiddenPages} />
          <Link
            href="https://github.com/AmanSagar0607/amansagar.in"
            target="_blank"
            rel="noreferrer"
            className="site-action-button site-github-button"
            {...agentAction("open-source", "GitHub profile", { href: "https://github.com/AmanSagar0607/amansagar.in" })}
          >
            <IconBrandGithub className="size-4" aria-hidden />
          </Link>
          <ThemeToggle className="site-action-button site-theme-button" />
        </div>
      </div>
    </header>
  );
};
