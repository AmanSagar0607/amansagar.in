"use client";

import { SponsorPopover } from "@/components/sponsor-popover";
import { sponsorsForPage, type PlacedSponsorAd } from "@/lib/sponsors";
import { AgentViewSwitch } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandMenu } from "@/components/command-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { DockTip } from "./dock-tip";
import { Home, ChevronDown, FolderOpen, IconArrowUpRight, IconBrandGithub, ImageIcon, Pencil } from "@/components/icons";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { NavigationItem } from "@/lib/admin/site-settings";

function visibility(item: NavigationItem) {
  return [
    !item.mobile && "max-sm:hidden!",
    !item.tablet && "sm:max-xl:hidden!",
    !item.desktop && "xl:hidden!",
  ].filter(Boolean).join(" ");
}

const dockIcons = {
  "/projects": FolderOpen,
  "/designs": ImageIcon,
  "/writing": Pencil,
};

export const Navbar = ({
  items,
  externalLinks,
  hiddenPages,
  sponsors = [],
}: {
  items: NavigationItem[];
  externalLinks: { github: string; x: string; resume: string };
  hiddenPages?: string[];
  sponsors?: PlacedSponsorAd[];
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

  const renderItem = (item: NavigationItem) => {
    const active = isActive(item.href);
    const className = visibility(item) + " flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm capitalize hover:bg-muted focus-visible:outline-2 aria-[current=page]:bg-muted";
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
          {item.label}
        </a>
      );
    }
    const external = item.external === true || !item.href.startsWith("/");
    if (external) {
      return (
        <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" className={className} {...agentAction("open-link", item.label, { href: item.href })}>
          {item.label}
          <IconArrowUpRight aria-hidden="true" className="size-3.5" />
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
        {item.label}
      </Link>
    );
  };

  const navigation = items.filter((item) => item.href !== "/" && (item.mobile || item.tablet || item.desktop));
  const moreItems = navigation.filter((item) => !Object.hasOwn(dockIcons, item.href));

  return (
    <nav aria-label="Primary navigation" className="compact-dock sticky top-[max(1rem,env(safe-area-inset-top))] z-50 mx-auto mt-4 mb-5 flex w-fit items-center rounded-full border p-1 backdrop-blur-md">
      <DockTip label="Home">
        <Link href="/" {...agentAction("navigate", "Home", { href: "/" })} aria-current={pathname === "/" ? "page" : undefined} className="dock-icon">
          <Home aria-hidden="true" />
        </Link>
      </DockTip>
      {Object.entries(dockIcons).map(([href, Icon]) => {
        const item = navigation.find((entry) => entry.href === href);
        return item && (
          <DockTip key={href} label={item.label}>
            <Link href={href} className={"dock-icon " + visibility(item)} aria-current={isActive(href) ? "page" : undefined}
              {...agentAction("navigate", item.label, { href })}>
              <Icon aria-hidden="true" />
            </Link>
          </DockTip>
        );
      })}
      <Popover>
        <DockTip label="More">
          <PopoverTrigger className="dock-icon" {...agentAction("open-navigation", "More navigation options")}>
            <ChevronDown aria-hidden="true" />
          </PopoverTrigger>
        </DockTip>
        <PopoverContent aria-label="More navigation options" sideOffset={12} className="flex max-h-[70dvh] w-56 flex-col overflow-y-auto rounded-2xl p-2">
          {moreItems.map((item) => (
            <PopoverClose key={item.id} asChild>{renderItem(item)}</PopoverClose>
          ))}
          <div className="flex items-center justify-around border-t pt-1 xl:hidden">
            <a href={externalLinks.x} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-sm hover:bg-muted">X</a>
            <a href={externalLinks.github} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-sm hover:bg-muted">GitHub</a>
            <SponsorPopover ads={sponsorsForPage(sponsors, pathname)} />
          </div>
          <div className="mt-1 flex items-center justify-between border-t px-2 pt-2">
            <AgentViewSwitch />
            <Link href="https://github.com/AmanSagar0607/amansagar.in" target="_blank" rel="noreferrer"
              className="rounded-full p-2 hover:bg-muted focus-visible:outline-2"
              {...agentAction("open-source", "View site source on GitHub")}>
              <IconBrandGithub className="size-5" aria-hidden />
            </Link>
          </div>
        </PopoverContent>
      </Popover>
      <span aria-hidden className="mx-1 h-5 w-px bg-foreground/20" />
      <CommandMenu triggerClassName="dock-icon" hideLabel hideShortcut tooltip="Search" externalLinks={externalLinks} hiddenPages={hiddenPages} />
      <ThemeToggle className="dock-icon border-0" />
    </nav>
  );
};
