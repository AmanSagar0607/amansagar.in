"use client"

import { memo, useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { ChevronDown, ChevronUp } from "@/components/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const lineVariants = {
  normal: { width: 12 },
  active: { width: 20 },
  hover: { width: 20 },
}

export type LineNavItem = {
  title: string
  href: string
  depth?: number
}

export type LineNavProps = {
  className?: string
  /** @fumadocsHref #linenavitem */
  items: LineNavItem[]
  /** Href of the active item. */
  activeHref?: string
  /** Scroll the active item into view on mount. */
  scrollActiveIntoView?: boolean
  ariaLabel?: string
  showSeparators?: boolean
  expandedHrefs?: ReadonlySet<string>
  onToggleTitle?: (href: string) => void
  /** Called when an item is clicked. */
  onItemClick?: (
    item: LineNavItem,
    event: React.MouseEvent<HTMLAnchorElement>
  ) => void
}

export function LineNav({
  className,
  items,
  activeHref,
  scrollActiveIntoView = true,
  ariaLabel = "Article sections",
  showSeparators = true,
  expandedHrefs,
  onToggleTitle,
  onItemClick,
}: LineNavProps) {
  const activeItemRef = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    if (scrollActiveIntoView) {
      activeItemRef.current?.scrollIntoView({ block: "center" })
    }
  }, [scrollActiveIntoView])

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("flex w-full min-w-0 flex-col gap-2 py-5.25", className)}
    >
      {items.map((item, index) => {
        const isActive = item.href === activeHref

        return (
          <LineNavItem
            key={item.href}
            ref={isActive ? activeItemRef : undefined}
            title={item.title}
            href={item.href}
            depth={item.depth}
            active={isActive}
            isLast={index === items.length - 1}
            showSeparator={showSeparators}
            expanded={expandedHrefs?.has(item.href) ?? false}
            onToggleTitle={onToggleTitle ? () => onToggleTitle(item.href) : undefined}
            onClick={
              onItemClick ? (event) => onItemClick(item, event) : undefined
            }
          />
        )
      })}
    </nav>
  )
}

const LineNavItem = memo(function LineNavItem({
  ref,
  title,
  href,
  depth,
  active = false,
  isLast = false,
  showSeparator = true,
  expanded = false,
  onToggleTitle,
  onClick,
}: {
  ref?: React.Ref<HTMLAnchorElement>
  title: string
  href: string
  depth?: number
  active?: boolean
  isLast?: boolean
  showSeparator?: boolean
  expanded?: boolean
  onToggleTitle?: () => void
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
}) {
  const titleViewportRef = useRef<HTMLSpanElement | null>(null)
  const fullTitleRef = useRef<HTMLSpanElement | null>(null)
  const [overflow, setOverflow] = useState(0)
  const [revealing, setRevealing] = useState(false)

  useEffect(() => {
    const viewport = titleViewportRef.current
    const fullTitle = fullTitleRef.current
    if (!viewport || !fullTitle) return

    const measure = () => {
      setOverflow(Math.max(0, fullTitle.getBoundingClientRect().width - viewport.clientWidth))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(fullTitle)
    return () => observer.disconnect()
  }, [title, expanded])

  const travelDuration = Math.max(0.8, overflow / 45)
  const holdDuration = Math.max(2.5, title.trim().split(/\s+/).length * 0.3)
  const resetDuration = 0.35
  const totalDuration = travelDuration + holdDuration + resetDuration
  const isAnimatingTitle = overflow > 0 && revealing

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-x-1 overflow-hidden">
      {/*
        Rendered as a plain anchor to stay framework-agnostic. For client-side
        navigation in Next.js, swap `motion.a` for `motion.create(Link)`
        (import Link from "next/link").
      */}
      <motion.a
        ref={ref}
        aria-label={title}
        aria-current={active ? "location" : undefined}
        data-depth={depth}
        className="group relative flex min-h-8 min-w-0 flex-1 basis-0 items-center gap-2 overflow-hidden py-1 after:absolute after:top-1/2 after:left-0 after:size-full after:-translate-y-1/2 after:p-3.5 data-[depth=3]:pl-2 data-[depth=4]:pl-4"
        href={href}
        initial={false}
        animate={active ? "active" : "normal"}
        whileHover="hover"
        onHoverStart={() => setRevealing(true)}
        onHoverEnd={() => setRevealing(false)}
        onClick={onClick}
      >
        <motion.span
          className="block h-px shrink-0 bg-foreground/20 transition-[background-color] ease-out group-hover:bg-foreground group-aria-[current=location]:bg-foreground"
          variants={lineVariants}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        />
        <span
          ref={titleViewportRef}
          className={cn(
            "relative block min-w-0 flex-1 text-sm text-muted-foreground transition-[color] ease-out group-hover:text-foreground group-aria-[current=location]:text-foreground",
            expanded ? "overflow-visible" : "overflow-hidden"
          )}
        >
          {expanded ? (
            <span aria-hidden="true" className="block whitespace-normal break-words">{title}</span>
          ) : (
            <>
              {/* Stays in the flow while the title scrolls, so the row keeps its height. */}
              <span aria-hidden="true" className={cn("block w-full overflow-hidden text-ellipsis whitespace-nowrap", isAnimatingTitle && "invisible")}>{title}</span>
              {isAnimatingTitle && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 flex w-max items-center whitespace-nowrap"
                  animate={revealing ? { x: [0, -overflow, -overflow, 0] } : { x: 0 }}
                  onAnimationComplete={() => setRevealing(false)}
                  transition={revealing
                    ? {
                        duration: totalDuration,
                        times: [0, travelDuration / totalDuration, (travelDuration + holdDuration) / totalDuration, 1],
                        ease: "linear",
                      }
                    : { duration: 0.2, ease: "easeOut" }}
                >
                  {title}
                </motion.span>
              )}
            </>
          )}
          <span
            ref={fullTitleRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 block w-max whitespace-nowrap opacity-0"
          >
            {title}
          </span>
        </span>
      </motion.a>

      {onToggleTitle && title.trim().length > 44 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative z-10 size-7 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
          aria-label={expanded ? `Collapse section title: ${title}` : `Expand section title: ${title}`}
          aria-expanded={expanded}
          onClick={onToggleTitle}
        >
          {expanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
        </Button>
      ) : null}

      {!isLast && showSeparator && (
        <>
          <span className="block h-px w-4 basis-full bg-foreground/10" />
        </>
      )}
    </div>
  )
})
