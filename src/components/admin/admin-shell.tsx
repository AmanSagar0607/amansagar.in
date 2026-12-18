"use client";

import { useState } from "react";
import { ForcedDarkPortalContext } from "@/components/ui/portal-theme";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  AppWindow,
  BriefcaseBusiness,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  FileText,
  FolderKanban,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SiteBrandMark } from "@/components/site-brand-mark";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

const groups = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Content management",
    items: [
      { label: "Blog posts", href: "/admin/posts", icon: FileText },
      { label: "Skills", href: "/admin/skills", icon: BookOpen },
      { label: "Pages", href: "/admin/pages", icon: FileText },
      { label: "Projects", href: "/admin/projects", icon: FolderKanban },
      { label: "Apps", href: "/admin/apps", icon: AppWindow },
      { label: "Journey", href: "/admin/activities", icon: BookOpen },
      { label: "Learning tracks", href: "/admin/tracks", icon: BookOpen },
      {
        label: "Daily challenges",
        href: "/admin/challenges",
        icon: CalendarCheck,
      },
      { label: "Achievements", href: "/admin/achievements", icon: Award },
      { label: "Media library", href: "/admin/media", icon: Image },
    ],
  },
  {
    label: "Career",
    items: [{ label: "Jobs", href: "/admin/jobs", icon: BriefcaseBusiness }],
  },
  {
    label: "System",
    items: [
      { label: "Settings", href: "/admin/settings", icon: Settings },
      { label: "Profile", href: "/admin/profile", icon: UserRound },
    ],
  },
];
const allItems = groups.flatMap((group) => group.items);

function Navigation({
  collapsed,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin navigation" className="space-y-6 p-3">
      {groups.map((group) => (
        <div key={group.label}>
          {!collapsed && (
            <h2 className="text-muted-foreground px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
              {group.label}
            </h2>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(item.href + "/");
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "focus-visible:ring-ring flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
                      active
                        ? "bg-accent text-foreground font-medium"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                    {collapsed && <span className="sr-only">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The server must authenticate before rendering this shell and its children. */
export function AdminShell({
  children,
  email,
  signOut,
}: {
  children: React.ReactNode;
  email: string;
  signOut: () => Promise<void>;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  if (pathname === "/admin/media") {
    return (
      <ForcedDarkPortalContext.Provider value={true}>
        <main className="dark glyph-admin-surface min-h-screen text-foreground">{children}</main>
      </ForcedDarkPortalContext.Provider>
    );
  }
  const current =
    allItems.find((item) => item.href === pathname) ||
    allItems.find(
      (item) => item.href !== "/admin" && pathname.startsWith(item.href + "/"),
    );
  return (
    <ForcedDarkPortalContext.Provider value={true}>
    <div className="dark bg-[#080809] text-foreground min-h-screen md:flex">
      <aside
        className={cn(
          "border-border fixed inset-y-0 left-0 z-40 hidden h-dvh shrink-0 border-r bg-[#0b0b0c] transition-[width] md:block",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div
          className={cn(
            "border-border flex h-16 items-center border-b px-4",
            collapsed && "justify-center px-0",
          )}
        >
          <Link href="/admin" aria-label="Admin dashboard" className="flex items-center gap-3 font-semibold tracking-tight">
            <SiteBrandMark theme="dark" />
            {!collapsed && <span>Aman Sagar <span className="block text-[10px] font-medium uppercase tracking-[0.17em] text-muted-foreground">Studio</span></span>}
          </Link>
        </div>
        <ScrollArea className="h-[calc(100dvh-4rem)]">
          <Navigation collapsed={collapsed} />
        </ScrollArea>
      </aside>
      <div className={cn("min-w-0 flex-1 transition-[margin]", collapsed ? "md:ml-16" : "md:ml-60")}>
        <header className="border-border sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-[#0b0b0c] px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>
            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open admin navigation"
                >
                  <Menu />
                </Button>
              </DialogTrigger>
              <DialogContent className="fixed inset-y-0 top-0 left-0 flex h-dvh w-72 max-w-[85vw] translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none p-0">
                <DialogTitle className="flex items-center gap-3 px-6 pt-6">
                  <SiteBrandMark theme="dark" />
                  Admin navigation
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Navigate between content management pages.
                </DialogDescription>
                <ScrollArea className="min-h-0 flex-1">
                  <Navigation onNavigate={() => setMobileOpen(false)} />
                </ScrollArea>
              </DialogContent>
            </Dialog>
            <nav
              aria-label="Breadcrumb"
              className="text-muted-foreground flex min-w-0 items-center gap-2 text-sm"
            >
              <Link href="/admin" className="hover:text-foreground">
                Admin
              </Link>
              {current && current.href !== "/admin" && (
                <>
                  <ChevronRight aria-hidden className="size-3" />
                  <span className="text-foreground truncate">
                    {current.label}
                  </span>
                </>
              )}
            </nav>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex min-h-10 min-w-0 max-w-[48vw] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 shadow-[inset_0_1px_1px_#ffffff30] backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-offset-2 sm:max-w-64"
                aria-label="Account menu"
              >
                <UserRound className="size-4 shrink-0" />
                <span className="min-w-0 truncate text-xs sm:text-sm">{email}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="max-w-64 truncate">
                {email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/admin/profile">
                  <UserRound />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <form action={signOut}>
                  <Button
                    variant="ghost"
                    className="flex w-full items-center gap-2 text-left"
                    type="submit"
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </Button>
                </form>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main
          id="admin-main"
          className="mx-auto w-full max-w-screen-2xl p-4 md:p-8"
        >
          {children}
        </main>
      </div>
    </div>
    </ForcedDarkPortalContext.Provider>
  );
}
