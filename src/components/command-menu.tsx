"use client";

import { DockTip } from "./navbar/dock-tip";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  Github,
  Home,
  LayoutGrid,
  Mail,
  Search,
  Send,
  Share2,
  BookOpen,
  Trophy,
  type IconComponent,
} from "@/components/icons";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { agentAction } from "@/lib/agent-action";

type CommandMenuItem = {
  label: string;
  href: string;
  icon: IconComponent;
  shortcut?: string;
};

type CommandMenuGroup = {
  heading: string;
  items: CommandMenuItem[];
};

const commandGroups: CommandMenuGroup[] = [
  {
    heading: "Pages",
    items: [
      { label: "Home", href: "/", icon: Home, shortcut: "H" },
      {
        label: "Projects",
        href: "/projects",
        icon: FolderKanban,
        shortcut: "P",
      },
      { label: "Writing", href: "/writing", icon: FileText, shortcut: "B" },
      { label: "Designs", href: "/designs", icon: LayoutGrid },
      { label: "Components", href: "/components", icon: LayoutGrid },
      { label: "Skills", href: "/skills", icon: BookOpen },
      { label: "About", href: "/about", icon: FileText },
      { label: "Journey", href: "/journey", icon: BookOpen, shortcut: "J" },
      { label: "Achievements", href: "/achievements", icon: Trophy },
      { label: "Contact", href: "/contact", icon: Mail, shortcut: "C" },
    ],
  },
  {
    heading: "Sections",
    items: [
      { label: "Experience", href: "/#experience", icon: BriefcaseBusiness },
      { label: "Socials", href: "/#socials", icon: Share2 },
    ],
  },
  {
    heading: "External",
    items: [
      {
        label: "GitHub",
        href: "/social/github",
        icon: Github,
      },
      {
        label: "Resume",
        href: "/resume",
        icon: Send,
      },
    ],
  },
];

type CommandMenuProps = {
  tooltip?: string;
  hiddenPages?: string[];
  triggerClassName?: string;
  hideLabel?: boolean;
  hideShortcut?: boolean;
  externalLinks?: { github: string; x: string; resume: string };
};

export function CommandMenu({
  hiddenPages = [],
  tooltip,
  triggerClassName,
  hideLabel = false,
  hideShortcut = false,
  externalLinks = {
    github: "https://github.com/AmanSagar0607",
    x: "https://x.com/amansagar0607",
    resume: "/resume",
  },
}: CommandMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "k" ||
        (!event.metaKey && !event.ctrlKey)
      ) {
        return;
      }

      event.preventDefault();
      setOpen((current) => !current);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const runCommand = (href: string) => {
    setOpen(false);

    if (href.startsWith("http") || href.startsWith("mailto:")) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }

    if (href === "/resume" || href.startsWith("/social/")) {
      window.location.assign(href);
      return;
    }

    router.push(href);
  };

  const resolvedGroups = commandGroups.map((group) => ({
    ...group,
    items: group.items.filter((item) => !hiddenPages.includes(item.href)).map((item) => ({
      ...item,
      href: item.href === "/social/github"
        ? externalLinks.github
        : item.href === "/social/x"
          ? externalLinks.x
          : item.href === "/resume"
            ? externalLinks.resume
            : item.href,
    })),
  })).filter((group) => group.items.length > 0);

  const trigger = (
      <Button
        type="button"
        variant="ghost"
        className={`${triggerClassName ?? ""} whitespace-nowrap`}
        aria-expanded={open}
        aria-haspopup="dialog"
        {...agentAction("open-search", "Open command menu")}
        onClick={() => setOpen(true)}
      >
        <Search className="size-4 shrink-0" aria-hidden />
        {hideLabel ? null : <span>Search</span>}
        {hideShortcut ? null : (
          <span aria-hidden className="site-kbd-group hidden xl:inline-flex">
          <kbd className="site-kbd whitespace-nowrap">Ctrl+K</kbd>
          </span>
        )}
      </Button>
  );

  return (
    <>
      {tooltip ? <DockTip label={tooltip}>{trigger}</DockTip> : trigger}

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        description="Search pages, sections, and external links."
        className="command-menu-dialog"
      >
        <CommandInput placeholder="Search Aman Sagar..." aria-label="Search public pages" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {resolvedGroups.map((group, groupIndex) => (
            <div key={group.heading}>
              {groupIndex > 0 ? <CommandSeparator /> : null}
              <CommandGroup heading={group.heading}>
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <CommandItem
                      key={item.href}
                      value={`${group.heading} ${item.label}`}
                      asChild
                      className="w-full text-left"
                      {...agentAction("navigate", item.label, { href: item.href })}
                      onSelect={() => runCommand(item.href)}
                    >
                      <button type="button" tabIndex={-1}>
                        <Icon className="size-4" aria-hidden />
                        <span>{item.label}</span>
                        {item.shortcut ? (
                          <CommandShortcut>{item.shortcut}</CommandShortcut>
                        ) : null}
                      </button>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </div>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
