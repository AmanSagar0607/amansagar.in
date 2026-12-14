"use client"

import { agentAction } from "@/lib/agent-action"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { IconBrandGithub, IconBrandX } from "@/components/icons"
import { ArrowUpRight, ChevronDown, Menu, X } from "@/components/icons"
import { SponsorPopover } from "@/components/sponsor-popover"
import { CommandMenu } from "@/components/command-menu"
import { SiteBrandMark } from "@/components/site-brand-mark"
import { NewBadge } from "@/components/navbar/new-badge"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { NavigationItem } from "@/lib/admin/site-settings"
import { sponsorsForPage, type PlacedSponsorAd } from "@/lib/sponsors"

type ExternalLinks = { github: string; x: string; resume: string }

export function MobileDock({
  items,
  externalLinks,
  hiddenPages,
  sponsors = [],
}: {
  items: NavigationItem[]
  externalLinks: ExternalLinks
  hiddenPages?: string[]
  sponsors?: PlacedSponsorAd[]
}) {
  const [open, setOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [sponsorsOpen, setSponsorsOpen] = useState(false)
  const [tablet, setTablet] = useState(false)
  const pathname = usePathname()
  const pageSponsors = sponsorsForPage(sponsors, pathname)
  const showSponsors = pageSponsors.length > 0
  const dockRef = useRef<HTMLDivElement | null>(null)
  const menuRef = useRef<HTMLButtonElement | null>(null)
  const visibleItems = items.filter((item) => tablet ? item.tablet : item.mobile)
  const primaryItems = visibleItems.filter((item) => item.placement === "primary")
  const moreItems = visibleItems.filter((item) => item.placement === "more")

  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px) and (max-width: 1279px)")
    const update = () => setTablet(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!open) setMoreOpen(false)
  }, [open])

  useEffect(() => {
    if (!open) return
    const dock = dockRef.current
    const handlePointerDown = (event: PointerEvent) => {
      if (!dock?.contains(event.target as Node)) setOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      setOpen(false)
      menuRef.current?.focus({ preventScroll: true })
    }
    document.addEventListener("pointerdown", handlePointerDown)
    dock?.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      dock?.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  return (
    <div
      ref={dockRef}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(.75rem+env(safe-area-inset-bottom))] z-50 px-3 sm:px-4 xl:hidden"
    >
      <div className="pointer-events-auto relative mx-auto w-full max-w-sm">
        <div className="border-border flex w-full items-center justify-between rounded-full border bg-linear-to-b from-white/95 to-neutral-100/95 px-2 py-2 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md dark:from-neutral-800/95 dark:to-neutral-950/95">
          <Link
            href="/"
            {...agentAction("navigate", "Home", { href: "/" })}
            aria-current={pathname === "/" ? "page" : undefined}
            onClick={() => {
              setOpen(false)
              setSponsorsOpen(false)
            }}
            className="relative flex size-11 shrink-0 items-center justify-center rounded-full after:pointer-events-none after:absolute after:inset-y-2 after:right-0 after:w-px after:bg-foreground/10"
          >
            <SiteBrandMark className="size-7" />
          </Link>
          <a
            href={externalLinks.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground flex size-11 shrink-0 items-center justify-center rounded-full transition-colors"
            {...agentAction("open-link", "X (Twitter)", { href: externalLinks.x })}
          >
            <IconBrandX className="h-4 w-4" />
          </a>
          <a
            href={externalLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground flex size-11 shrink-0 items-center justify-center rounded-full transition-colors"
            {...agentAction("open-link", "GitHub", { href: externalLinks.github })}
          >
            <IconBrandGithub className="h-4 w-4" />
          </a>
          <CommandMenu
            triggerClassName="text-foreground border-foreground/10 bg-foreground/5 hover:bg-foreground/10 flex size-12 shrink-0 items-center justify-center rounded-full border transition-colors [&_svg]:size-5!"
            hideLabel
            hideShortcut
            externalLinks={externalLinks}
            hiddenPages={hiddenPages}
          />
          {showSponsors && (
            <SponsorPopover
              ads={pageSponsors}
              className="size-11 shrink-0"
              open={sponsorsOpen}
              onOpenChange={(value) => {
                setSponsorsOpen(value)
                if (value) setOpen(false)
              }}
              contentClassName="xl:hidden"
            />
          )}
          <Button
            ref={menuRef}
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setSponsorsOpen(false)
              setOpen((value) => !value)
            }}
            className={cn(
              "text-muted-foreground hover:text-foreground flex size-11 shrink-0 items-center justify-center rounded-full transition-colors",
              open && "bg-accent text-foreground",
            )}
            {...agentAction("toggle-navigation", open ? "Close menu" : "Open menu", { expanded: !open })}
            data-state={open ? "open" : "closed"}
            aria-expanded={open}
            aria-controls={open ? "mobile-site-navigation" : undefined}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        {open && (
          <Collapsible
            open={moreOpen}
            onOpenChange={setMoreOpen}
            className="border-border absolute bottom-[calc(100%+0.5rem)] left-1/2 z-50 flex w-full -translate-x-1/2 flex-col overflow-hidden rounded-2xl border bg-linear-to-b from-white to-neutral-100 p-1.5 shadow-lg transition-[height] duration-300 ease-out motion-reduce:transition-none dark:from-neutral-800 dark:to-neutral-950"
            style={{
              height: `min(${primaryItems.length * 48 + (moreOpen ? moreItems.length * 48 + 60 : 0) + 60}px, 72dvh, calc(100dvh - 6rem - env(safe-area-inset-bottom)))`,
            }}
          >
            <ScrollArea
              id="mobile-site-navigation"
              className="min-h-0 w-full flex-1"
            >
              <nav aria-label="Site navigation" className="w-full space-y-1">
                {primaryItems.map((item) => {
                  const external = item.external === true || !item.href.startsWith("/")
                  const route = item.href.split(/[?#]/, 1)[0]
                  const active = !external && (pathname === route || (route !== "/" && pathname.startsWith(`${route}/`)))
                  const className = cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 overflow-hidden rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors",
                    active ? "text-foreground bg-accent" : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
                  )
                  const content = (
                    <>
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="max-w-full truncate leading-4">{item.label}</span>
                        {item.href === "/components" && <NewBadge />}
                      </span>
                      {external && <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />}
                    </>
                  )

                  if (external) {
                    return (
                      <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className={className} {...agentAction("open-link", item.label, { href: item.href })}>
                        {content}
                      </a>
                    )
                  }
                  if (item.href.startsWith("/#")) {
                    return <a key={item.id} href={item.href} onClick={() => setOpen(false)} className={className} {...agentAction("navigate", item.label, { href: item.href })}>{content}</a>
                  }
                  return <Link key={item.id} href={item.href} onClick={() => setOpen(false)} className={className} aria-current={active ? "page" : undefined} {...agentAction("navigate", item.label, { href: item.href })}>{content}</Link>
                })}
                <CollapsibleTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex min-h-11 w-full shrink-0 justify-between rounded-lg border-t px-3 pt-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"
                    {...agentAction("toggle-more-navigation", moreOpen ? "Fewer options" : "More options", { expanded: !moreOpen })}
                  >
                    <span>{moreOpen ? "Fewer options" : "More options"}</span>
                    <ChevronDown className={cn("size-4 motion-safe:transition-transform motion-safe:duration-200", moreOpen && "rotate-180")} aria-hidden="true" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="overflow-hidden motion-safe:data-[state=open]:animate-[mobile-nav-down_220ms_ease-out] motion-safe:data-[state=closed]:animate-[mobile-nav-up_180ms_ease-in]">
                  <div className="space-y-1 pt-1">
                    {moreItems.map((item) => {
                      const external = item.external === true || !item.href.startsWith("/")
                      const route = item.href.split(/[?#]/, 1)[0]
                      const active = !external && (pathname === route || (route !== "/" && pathname.startsWith(`${route}/`)))
                      const className = cn(
                        "flex min-h-11 w-full items-center justify-between gap-3 overflow-hidden rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                        active ? "text-foreground bg-accent" : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
                      )
                      const content = <><span className="min-w-0 truncate">{item.label}</span>{external && <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />}</>
                      const action = agentAction(external ? "open-link" : "navigate", item.label, { href: item.href })
                      if (external) return <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className={className} {...action}>{content}</a>
                      if (item.href.startsWith("/#")) return <a key={item.id} href={item.href} onClick={() => setOpen(false)} className={className} {...action}>{content}</a>
                      return <Link key={item.id} href={item.href} onClick={() => setOpen(false)} className={className} aria-current={active ? "page" : undefined} {...action}>{content}</Link>
                    })}
                    <div className="border-border text-muted-foreground flex items-center justify-between gap-3 border-t px-3 pt-1 text-[13px] font-medium">
                      <span>Theme</span>
                      <ThemeToggle className="size-11 shrink-0 rounded-full" />
                    </div>
                  </div>
                </CollapsibleContent>
              </nav>
            </ScrollArea>
          </Collapsible>
        )}
      </div>
    </div>
  )
}
