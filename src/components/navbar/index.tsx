"use client";

import { SponsorPopover } from "@/components/sponsor-popover";
import { sponsorsForPage, type PlacedSponsorAd } from "@/lib/sponsors";
import { AgentViewSwitch } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LiquiGlass } from "@liqui-design/glass";
import { CommandMenu } from "@/components/command-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { MenuSnow, SantaCap } from "@/components/winter/decorations";
import { DockTip } from "./dock-tip";
import { StudioBar } from "@/components/studio/studio-bar";
import { StudioWidgetRows } from "@/components/studio/studio-widgets";
import { ChevronDown, IconArrowUpRight, IconBrandGithub, BookOpen, Code, FileText, Globe, LayoutGrid, Mail, Sparkles, UserRound } from "@/components/icons";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { NavigationItem } from "@/lib/admin/site-settings";

function visibility(item: NavigationItem) {
  return [
    !item.mobile && "max-sm:hidden!",
    !item.tablet && "sm:max-xl:hidden!",
    !item.desktop && "xl:hidden!",
  ].filter(Boolean).join(" ");
}

const dockItems = [
  ["/projects", "Projects", "folder"],
  ["/designs", "Designs", "gallery"],
  ["/writing", "Write", "pen"],
] as const;

const moreIcons: Record<string, typeof BookOpen> = {
  "/about": UserRound, "/contact": Mail, "/components": LayoutGrid,
  "/skills": Code, "/apps": LayoutGrid, "/journey": BookOpen,
  "/achievements": Sparkles, "/resume": FileText,
};

const dockPaths: ReadonlySet<string> = new Set(dockItems.map(([path]) => path));

function DockIcon({ name }: { name: "home" | "folder" | "gallery" | "pen" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "home" && <path d="m3 10 9-7 9 7v10h-6v-6H9v6H3Z" />}
      {name === "folder" && <path d="M3 20V5h6l3 3h9v12ZM3 8h9" />}
      {name === "gallery" && <>
        <rect x="6" y="4" width="15" height="13" rx="2" />
        <path d="M3 8v11a1 1 0 0 0 1 1h13M7 14l4-4 4 4 2-2 3 3" />
        <circle cx="16.5" cy="8" r="1" />
      </>}
      {name === "pen" && <>
        <path d="m3 21 3-11 7-5 6 6-5 7Zm10-16 3-3 6 6-3 3M3 21l7-7" />
        <circle cx="11.5" cy="12.5" r="2" />
      </>}
    </svg>
  );
}

export const Navbar = ({
  items,
  externalLinks,
  hiddenPages,
  sponsors = [],
  studio = false,
  year,
  stars,
}: {
  items: NavigationItem[];
  externalLinks: { github: string; x: string; resume: string };
  hiddenPages?: string[];
  sponsors?: PlacedSponsorAd[];
  studio?: boolean;
  year?: number;
  stars?: number;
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
    const Icon = moreIcons[item.href] ?? Globe;
    const content = <><span>{item.label}</span><Icon aria-hidden="true" className="size-5 shrink-0" /></>;
    const className = visibility(item) + " glass-more-row" + (item.href === "/resume" ? " xl:hidden" : "");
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
    const external = item.href === "/resume" || item.href.startsWith("/social/") || item.external === true || !item.href.startsWith("/");
    if (external) {
      return (
        <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" className={className} {...agentAction("open-link", item.label, { href: item.href })}>
          {content}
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
        {content}
      </Link>
    );
  };

  const navigation = items.filter((item) => item.href !== "/" && (item.mobile || item.tablet || item.desktop));
  const moreItems = navigation.filter((item) => !dockPaths.has(item.href));

  const tools = (
    <div className="dock-tools" role="group" aria-label="More site tools">
          <CommandMenu triggerClassName="dock-icon" hideLabel hideShortcut tooltip="Search" externalLinks={externalLinks} hiddenPages={hiddenPages} />
          <Popover>
            <DockTip label="More">
              {/* On a wide screen everything in this menu is already on the page or in search. */}
              <PopoverTrigger className={`dock-icon${studio ? " studio-more-trigger" : ""}`} {...agentAction("open-navigation", "More navigation options")}>
                <ChevronDown aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-200 [[data-state=open]_&]:rotate-180" />
              </PopoverTrigger>
            </DockTip>
            <PopoverContent
              aria-label="More navigation options"
              sideOffset={12}
              align="end"
              collisionPadding={12}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={`glass-more-menu w-72 max-w-[calc(100vw-1.5rem)] p-0${studio ? " studio-menu" : ""}`}
            >
              <LiquiGlass radius={28} bezel={12} refraction={48} frost={1} contentClassName="flex max-h-[min(70dvh,var(--radix-popover-content-available-height))] flex-col overflow-y-auto p-3">
                <p className="px-3 pt-1 pb-2 text-xs text-muted-foreground">Explore</p>
                <div className={studio ? "studio-menu-explore" : "contents"}>
                  {moreItems.map((item) => (
                    <PopoverClose key={item.id} asChild>{renderItem(item)}</PopoverClose>
                  ))}
                </div>
                {!studio && <div className="flex items-center justify-around border-t pt-1 xl:hidden">
                  <a href={externalLinks.x} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-sm hover:bg-muted">X</a>
                  <a href={externalLinks.github} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-sm hover:bg-muted">GitHub</a>
                  <SponsorPopover ads={sponsorsForPage(sponsors, pathname)} />
                </div>}
                {studio && <StudioWidgetRows />}
                {!studio && <div className="mt-1 flex items-center justify-between border-t px-2 pt-2">
                  <AgentViewSwitch />
                  <Link href="https://github.com/AmanSagar0607/amansagar.in" target="_blank" rel="noreferrer"
                    className="rounded-full p-2 hover:bg-muted focus-visible:outline-2"
                    {...agentAction("open-source", "View site source on GitHub")}>
                    <IconBrandGithub className="size-5" aria-hidden />
                  </Link>
                </div>}
              </LiquiGlass>
            </PopoverContent>
          </Popover>

        </div>
  );

  if (studio) return <StudioBar hiddenPages={hiddenPages} pathname={pathname} tools={tools} year={year} stars={stars} />;

  return (
    <div className="dock-space">
      <div className="dock-position">
        <MenuSnow />
        <nav aria-label="Primary navigation" className="compact-dock">
          <DockTip label="Home">
            <Link href="/" {...agentAction("navigate", "Home", { href: "/" })} aria-current={pathname === "/" ? "page" : undefined} className="dock-icon">
              <span className="winter-home-anchor"><DockIcon name="home" /><SantaCap className="winter-home" /></span>
            </Link>
          </DockTip>
          {dockItems.map(([href, label, icon]) => {
            const item = navigation.find((entry) => entry.href === href);
            return item && (
              <DockTip key={href} label={label}>
                <Link href={href} className={"dock-icon " + visibility(item)} aria-current={isActive(href) ? "page" : undefined}
                  {...agentAction("navigate", label, { href })}>
                  <DockIcon name={icon} />
                </Link>
              </DockTip>
            );
          })}

          <span aria-hidden="true" className="dock-divider" />
          <ThemeToggle className="dock-icon border-0" />
        </nav>
        {tools}
      </div>
    </div>
  );
};
