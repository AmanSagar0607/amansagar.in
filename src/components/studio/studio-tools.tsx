"use client";

import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useAgentView } from "@/components/agent-readable";
import { DockTip } from "@/components/navbar/dock-tip";
import { handwriting } from "@/components/section-note";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { agentAction } from "@/lib/agent-action";
import { studioLayoutCookie, studioLayoutEvent, type StudioLayout } from "@/lib/studio-layout";
import { revealTheme } from "@/lib/theme-reveal";
import { snowPreference } from "@/lib/winter-theme";

const store = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* The choice lasts for this page. */ } };

function subscribeLayout(change: () => void) {
  window.addEventListener(studioLayoutEvent, change);
  return () => window.removeEventListener(studioLayoutEvent, change);
}
export function useStudioLayout(initial: StudioLayout): StudioLayout {
  return useSyncExternalStore(subscribeLayout, () => (document.documentElement.dataset.layout as StudioLayout) ?? initial, () => initial);
}
/** The lead project flies to its new place while the introduction slides over and the rest fades. */
function toggleLayout() {
  const root = document.documentElement;
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return applyLayout();
  root.dataset.layoutSwitch = "";
  document.startViewTransition(() => flushSync(applyLayout)).finished.finally(() => { delete root.dataset.layoutSwitch; });
}
function applyLayout() {
  rememberLayoutHint();
  const next = document.documentElement.dataset.layout === "wall" ? "focus" : "wall";
  document.documentElement.dataset.layout = next;
  document.cookie = `${studioLayoutCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event(studioLayoutEvent));
  window.scrollTo({ top: 0, behavior: "instant" });
}

/** A single-key shortcut that stays out of the way of typing and browser shortcuts. */
function useShortcut(key: string, run: () => void) {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key || event.metaKey || event.ctrlKey || event.altKey || event.repeat || event.defaultPrevented) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, dialog, [contenteditable], [role=dialog]")) return;
      event.preventDefault();
      run();
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [key, run]);
}

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const layoutHintKey = "studio-layout-hint-seen";
let shownThisVisit = false;

function rememberLayoutHint() {
  shownThisVisit = true;
  store(layoutHintKey, "1");
}

function LayoutHint({ wall }: { wall: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (shownThisVisit) return;
    try {
      if (localStorage.getItem(layoutHintKey)) return;
    } catch { /* Private browsing can restrict storage. */ }

    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    function stop() {
      window.clearTimeout(timer);
      controller.abort();
    }
    function dismiss() {
      stop();
      setVisible(false);
    }
    function start() {
      window.clearTimeout(timer);
      if (shownThisVisit) return dismiss();
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if (window.scrollY > 20 || document.querySelector("dialog[open], [role=dialog]")) return;
        rememberLayoutHint();
        setVisible(true);
        timer = window.setTimeout(dismiss, 5500);
      }, 1400);
    }
    start();
    document.addEventListener("visibilitychange", start, { signal });
    window.addEventListener(studioLayoutEvent, dismiss, { signal });
    window.addEventListener("pointerdown", dismiss, { signal, passive: true });
    window.addEventListener("keydown", dismiss, { signal });
    window.addEventListener("scroll", dismiss, { signal, passive: true });
    return stop;
  }, []);

  if (!visible) return null;
  return (
    <span className={`studio-layout-hint ${handwriting.className}`} aria-hidden="true">
      <svg viewBox="0 0 38 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength="1" d="M36 18C21 23 6 17 5 2M1 10Q4 5 5 2L12 8" />
      </svg>
      {wall ? "Try classic view" : "Try wall view"}
    </span>
  );
}

function LayoutToggle() {
  const wall = useStudioLayout("focus") === "wall";
  useShortcut("l", toggleLayout);
  const label = wall ? "Switch to classic layout" : "Switch to wall layout";
  return (
    <span className="studio-layout-switch">
      <DockTip label={`${label} (L)`}>
        <button type="button" className="dock-icon" aria-keyshortcuts="L" data-ui-sound="activate" onClick={toggleLayout} {...agentAction("set-layout", label)}>
          <Icon><rect x="4" y="4" width="16" height="16" rx="4" />
            <path className="studio-layout-line" d="M12 4v16" style={{ rotate: wall ? "0deg" : "90deg" }} /></Icon>
        </button>
      </DockTip>
      <LayoutHint wall={wall} />
    </span>
  );
}

function PlainTextToggle() {
  const context = useAgentView();
  useShortcut("r", () => context?.setView(context.view === "machine" ? "human" : "machine"));
  if (!context) return null;
  const machine = context.view === "machine";
  const label = machine ? "Human view" : "Machine view";
  return (
    <DockTip label={machine ? "Back to the page (R)" : "Plain text view (R)"}>
      <button type="button" className="dock-icon" aria-keyshortcuts="R" data-ui-sound="activate" onClick={(event) => context.setView(machine ? "human" : "machine", event.currentTarget)}
        {...agentAction("set-view", label, { view: machine ? "human" : "machine" })}>
        <Icon><path d="M12 7V4M2.5 13v3m19-3v3" /><rect x="5" y="7" width="14" height="13" rx="4" /><path d="M9.5 12.5v2m5-2v2" /><circle cx="12" cy="3.5" r=".6" /></Icon>
      </button>
    </DockTip>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => { try { setOn(localStorage.getItem("tap-sounds") === "on"); } catch { setOn(false); } };
    read();
    window.addEventListener("tap-sounds-change", read);
    return () => window.removeEventListener("tap-sounds-change", read);
  }, []);
  function toggle() {
    store("tap-sounds", on ? "off" : "on");
    window.dispatchEvent(new CustomEvent("tap-sounds-change", { detail: !on }));
  }
  useShortcut("m", toggle);
  return (
    <DockTip label={on ? "Turn sound off (M)" : "Turn sound on (M)"}>
      <button type="button" className="dock-icon" aria-keyshortcuts="M" data-tap-toggle="" aria-pressed={on} onClick={toggle} {...agentAction("toggle-sound", "Interface sounds")}>
        <Icon><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5Z" />{on ? <path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" /> : <path d="m16 10 4 4m0-4-4 4" />}</Icon>
      </button>
    </DockTip>
  );
}

const themes = [["system", "System theme"], ["light", "Light theme"], ["dark", "Dark theme"], ["sky", "Sky theme"]] as const;

function ThemePicker() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [snowing, setSnowing] = useState(false);
  useEffect(() => {
    setMounted(true);
    const read = () => setSnowing(document.documentElement.hasAttribute("data-snowing"));
    read();
    window.addEventListener("snowing-change", read);
    return () => window.removeEventListener("snowing-change", read);
  }, []);
  useShortcut("d", () => revealTheme(() => setTheme(resolvedTheme === "dark" ? "light" : "dark")));
  return (
    <Popover>
      <DockTip label="Theme (D)">
        <PopoverTrigger className="dock-icon" aria-keyshortcuts="D" {...agentAction("open-theme", "Theme")}>
          <Icon><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" /></Icon>
        </PopoverTrigger>
      </DockTip>
      <PopoverContent aria-label="Theme" align="center" sideOffset={6} className="studio-themes">
        {themes.map(([id, label]) => (
          <button key={id} type="button" aria-label={label} aria-pressed={mounted && theme === id} data-swatch={id} data-ui-sound="activate"
            onClick={(event) => { if (theme !== id) revealTheme(() => setTheme(id), event.currentTarget); }}>
            <span>{mounted && theme === id && id !== "system" && <Icon><path d="m6 12.5 4 4 8-9" /></Icon>}</span>
          </button>
        ))}
        <button type="button" aria-label="Snow" aria-pressed={snowing} data-swatch="snow" data-ui-sound="activate" onClick={() => {
          store(snowPreference, snowing ? "off" : "on");
          window.dispatchEvent(new Event(snowPreference));
        }}>
          <span><Icon><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5m-5 15L12 17l2.5 2.5" /></Icon></span>
        </button>
      </PopoverContent>
    </Popover>
  );
}

export function StudioTools({ year, stars, children }: { year?: number; stars?: number; children: ReactNode }) {
  const home = usePathname() === "/";
  const machine = useAgentView()?.view === "machine";
  return (
    <div className="studio-tools" role="group" aria-label="Site tools">
      {year && <a href={`/work/${year}`} className="studio-tool-text" {...agentAction("navigate", `Work from ${year}`, { href: `/work/${year}` })}>{year}</a>}
      <a href="https://github.com/AmanSagar0607/amansagar.in" target="_blank" rel="noopener noreferrer" className="studio-tool-text"
        {...agentAction("open-source", stars ? `Site source on GitHub, ${stars} ${stars === 1 ? "star" : "stars"}` : "Site source on GitHub")}>
        <GitHubMark />{stars ? <span>{stars}</span> : null}
      </a>
      {home && !machine && <LayoutToggle />}
      <PlainTextToggle />
      <SoundToggle />
      <ThemePicker />
      {children}
    </div>
  );
}

export function GitHubMark() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>;
}
