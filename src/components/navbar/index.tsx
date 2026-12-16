"use client";

import { AgentViewSwitch } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandMenu } from "@/components/command-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { SiteBrandMark } from "@/components/site-brand-mark";
import { BookOpen, ChevronDown, FolderOpen, IconArrowUpRight, IconBrandGithub, LayoutGrid, NotebookPen, Palette, Sparkles } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import type { NavigationItem } from "@/lib/admin/site-settings";

const dockIcons = {
  "/projects": FolderOpen,
  "/components": LayoutGrid,
  "/skills": Sparkles,
  "/blog": NotebookPen,
  "/designs": Palette,
} as const;

const dockItemClass = "group inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/75 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm aria-[current=page]:ring-1 aria-[current=page]:ring-border data-[state=open]:bg-muted data-[state=open]:text-foreground";

function DockLabel({ label }: { label: string }) {
  return (
    <span aria-hidden="true" className="grid grid-cols-[0fr] whitespace-nowrap motion-safe:transition-[grid-template-columns] motion-safe:duration-200 group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] group-aria-[current=page]:grid-cols-[1fr] group-data-[state=open]:grid-cols-[1fr]">
      <span className="overflow-hidden"><span className="ml-2">{label}</span></span>
    </span>
  );
}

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

  const renderItem = (item: NavigationItem, className: string, dock = false) => {
    const active = isActive(item.href);
    const Icon = dockIcons[item.href as keyof typeof dockIcons] ?? BookOpen;
    const content = dock ? <><Icon aria-hidden="true" className="size-4 shrink-0" /><DockLabel label={item.label} /></> : item.label;
    if (item.href.startsWith("/#")) {
      return (
        <a
          key={item.id}
          href={item.href}
          className={className}
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          onClick={(event) => {
            event.preventDefault();
            if (pathname === "/" && scrollToAnchor(item.href)) return;
            window.location.href = item.href;
          }}
        >
          {content}
        </a>
      );
    }
    const external = item.external === true || !item.href.startsWith("/");
    if (external) {
      return (
        <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" className={className} {...agentAction("open-link", item.label, { href: item.href })}>
          {content}
          {!dock && <IconArrowUpRight aria-hidden="true" className="text-muted-foreground h-3.5 w-3.5" />}
        </a>
      );
    }
    return (
      <Link
        key={item.id}
        href={item.href}
        className={className}
        aria-current={active ? "page" : undefined}
        {...agentAction("navigate", item.label, { href: item.href })}
      >
        {content}
      </Link>
    );
  };

  const primaryItems = items.filter((item) => item.desktop && (item.placement === "primary" || item.href === "/designs"));
  const moreItems = items.filter((item) => item.desktop && item.placement === "more" && item.href !== "/designs");

  return (
    <nav aria-label="Primary navigation" className="sticky top-4 z-50 mx-auto mt-4 mb-5 hidden w-fit max-w-[calc(100vw-2rem)] items-center gap-0.5 rounded-full border border-border/80 bg-card/95 px-2 py-1 shadow-[0_12px_28px_-16px_color-mix(in_oklab,var(--foreground)_45%,transparent)] backdrop-blur xl:flex">
          <Link href="/" {...agentAction("navigate", "Home", { href: "/" })} aria-current={pathname === "/" ? "page" : undefined} className={dockItemClass}>
            <SiteBrandMark className="size-7 shrink-0" /><DockLabel label="Home" />
          </Link>
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto p-1">
            {primaryItems.filter((item) => item.href !== "/").map((item) => renderItem(item, dockItemClass, true))}
          </div>

          {moreItems.length > 0 && <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                className={dockItemClass}
                {...agentAction("open-navigation", "More navigation options")}
              >
                <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
                <DockLabel label="More" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side="bottom"
              sideOffset={14}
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
          <div role="group" aria-label="Site controls" className="ml-1 flex shrink-0 items-center gap-1.5 border-l pl-2">
            <AgentViewSwitch />
            <CommandMenu triggerClassName="site-action-button site-search-button" hideLabel externalLinks={externalLinks} hiddenPages={hiddenPages} />
            <Link
              href="https://github.com/AmanSagar0607/amansagar.in"
              target="_blank"
              rel="noreferrer"
              className="site-action-button site-github-button"
              {...agentAction("open-source", "View site source on GitHub", { href: "https://github.com/AmanSagar0607/amansagar.in" })}
            >
              <IconBrandGithub className="size-4" aria-hidden />
            </Link>
            <ThemeToggle className="site-action-button site-theme-button" />
          </div>
    </nav>
  );
};
