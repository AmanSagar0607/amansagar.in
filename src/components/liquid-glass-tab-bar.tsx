"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LiquiGlass } from "@liqui-design/glass";
import { Check, Menu } from "@/components/icons";

const statuses = [
  { label: "Online", color: "#22c55e" },
  { label: "Idle", color: "#eab308" },
  { label: "Do Not Disturb", color: "#ef4444" },
  { label: "Invisible", color: "#94a3b8" },
] as const;
const tabs = ["Members", "Chats", "Activity"] as const;

export function LiquidGlassTabBar({ name = "Aman", avatar = "/aman-avatar.webp", compact: controlledCompact }: {
  name?: string;
  avatar?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const id = useId();
  const [tab, setTab] = useState("Chats");
  const [status, setStatus] = useState(0);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const compact = controlledCompact ?? scrolled;
  const transition = reduce ? { duration: 0.12 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.22 };

  useEffect(() => {
    if (open) document.getElementById(id + "-status-" + status)?.focus();
  }, [open, id, status]);

  useEffect(() => {
    let previous = window.scrollY;
    function update() {
      const next = window.scrollY;
      if (next < 40) { setScrolled(false); previous = next; }
      else if (Math.abs(next - previous) > 6) { setScrolled(next > previous); previous = next; }
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: globalThis.PointerEvent) {
      if (!(event.target instanceof Element) || !event.target.closest('[data-status-bar="' + id + '"]')) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open, id]);

  return <div data-status-bar={id} className="relative mx-auto w-fit max-w-full text-foreground" onKeyDown={event => {
    if (event.key === "Escape") { setOpen(false); document.getElementById(id + "-trigger")?.focus(); }
  }}>
    <AnimatePresence>
      {open && <motion.div initial={{ opacity: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reduce ? 0 : 8 }} transition={transition}
        className="absolute bottom-full right-0 mb-3 w-60 max-w-[calc(100vw-2rem)]">
        <LiquiGlass radius={22} bezel={10} frost={0.8} contentClassName="p-2">
          <div id={id + "-menu"} role="group" aria-label="Set your status">
            {statuses.map((item, index) => <button key={item.label} id={id + "-status-" + index} type="button" aria-pressed={status === index}
              onKeyDown={event => {
                const next = event.key === "ArrowDown" ? (index + 1) % statuses.length : event.key === "ArrowUp" ? (index + statuses.length - 1) % statuses.length : -1;
                if (next >= 0) { event.preventDefault(); document.getElementById(id + "-status-" + next)?.focus(); }
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm hover:bg-foreground/10 focus-visible:outline-2"
              onClick={() => { setStatus(index); setOpen(false); document.getElementById(id + "-trigger")?.focus(); }}>
              <span className="size-2.5 rounded-full" style={{ background: item.color }} />
              <span className="flex-1 text-left">{item.label}</span>{status === index && <Check aria-hidden="true" className="size-4" />}
            </button>)}
          </div>
        </LiquiGlass>
      </motion.div>}
    </AnimatePresence>
    <motion.div layout={!reduce} transition={transition}>
      <LiquiGlass radius={40} bezel={9} frost={0.55} contentClassName="flex items-center gap-1 p-1.5">
        <div role="group" aria-label="Chat views" className="flex items-center">
          {(compact ? [tab] : tabs).map(label => <button key={label} type="button" aria-pressed={tab === label}
            aria-label={label} onClick={() => setTab(label)}
            className="relative grid min-h-11 min-w-11 place-items-center rounded-full px-3 text-xs focus-visible:outline-2">
            {tab === label && <motion.span layoutId={reduce ? undefined : id + "-selection"} transition={transition} className="absolute inset-0 rounded-full bg-foreground/10" />}
            <span className="relative">{compact ? <Menu aria-hidden="true" className="size-4" /> : label}</span>
          </button>)}
        </div>
        <motion.button layout={!reduce} transition={transition} id={id + "-trigger"} type="button"
          aria-label={name + ", " + statuses[status].label + ". Change status"} aria-expanded={open} aria-controls={id + "-menu"}
          onClick={() => setOpen(value => !value)} className="flex min-h-11 items-center gap-2 rounded-full px-1.5 focus-visible:outline-2">
          <motion.img layoutId={reduce ? undefined : id + "-avatar"} src={avatar} alt="" className="size-9 rounded-full object-cover" />
          {compact && <span className="max-w-24 truncate text-sm font-medium">{name}</span>}
          <motion.span key={status} initial={{ scale: reduce ? 1 : 0.5 }} animate={{ scale: 1 }} transition={transition}
            className="mr-1 size-2.5 rounded-full" style={{ background: statuses[status].color }} />
        </motion.button>
      </LiquiGlass>
    </motion.div>
  </div>;
}
