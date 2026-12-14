"use client";

import Link, { type LinkProps } from "next/link";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { ViewTransitionLoader, preloadViewTransition, viewTransitionDuration } from "@/components/view-transition-loader";
import { SITE_URL } from "@/lib/site-url";
import { serializeJsonLd } from "@/lib/json-ld";
import { cn } from "@/lib/utils";
import { agentAction, isComposedAgentPage } from "@/lib/agent-action";

type View = "human" | "machine";
export type AgentSchema = "Person" | "Project" | "BlogPosting" | "ContactPage" | "Action";
type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue | undefined };

export type AgentReadableData = {
  id: string;
  title: string;
  url: string;
  description?: string;
  markdown?: string;
  date?: string;
  tags?: readonly string[];
  fields?: { [key: string]: JsonValue | undefined };
  structuredData?: { [key: string]: JsonValue | undefined };
};

const ViewContext = createContext<{ view: View; setView: (view: View, trigger?: HTMLElement) => void } | null>(null);
const key = "agent-readable-view";
const motionPreference = "(prefers-reduced-motion: reduce)";
const directions = { human: "machine-to-human", machine: "human-to-machine" } as const;
const transitionTiming = {
  full: { swap: viewTransitionDuration / 2, leave: viewTransitionDuration + 200, end: viewTransitionDuration + 330 },
  reduced: { swap: 0, leave: 35, end: 100 },
};

type ViewChange = {
  target: View;
  reducedMotion: boolean;
  phase: "active" | "leaving";
  id: number;
  scrollX: number;
  scrollY: number;
  focus?: HTMLElement;
};

function findVisibleViewButton(view: View) {
  const label = view === "human" ? "Human view" : "Machine view";
  return [...document.querySelectorAll<HTMLElement>(`button[data-action="set-view"][aria-label="${label}"]`)]
    .find((button) => button.getClientRects().length > 0);
}

function restoreScroll(change: ViewChange) {
  if (window.scrollX !== change.scrollX || window.scrollY !== change.scrollY) {
    window.scrollTo({ left: change.scrollX, top: change.scrollY, behavior: "instant" });
  }
}

function getView(): View {
  const requested = new URLSearchParams(window.location.search).get("view");
  if (requested === "machine" || requested === "human") return requested;
  try {
    const saved = localStorage.getItem(key);
    if (saved === "machine" || saved === "human") return saved;
  } catch { /* Storage can be disabled. */ }
  return document.cookie.split("; ").includes(`${key}=machine`) ? "machine" : "human";
}

function persist(view: View) {
  try { localStorage.setItem(key, view); } catch { /* Cookie remains available. */ }
  document.cookie = `${key}=${view}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

export function AgentReadableProvider({ children, initialView = "human" }: { children: ReactNode; initialView?: View }) {
  const [view, setCurrentView] = useState<View>(initialView);
  const [transition, setTransition] = useState<ViewChange>();
  const current = useRef(initialView);
  const pending = useRef<ViewChange | undefined>(undefined);
  const sequence = useRef(0);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  const updateView = useCallback((next: View) => {
    current.current = next;
    setCurrentView(next);
    persist(next);
    const url = new URL(window.location.href);
    url.searchParams.set("view", next);
    history.replaceState(history.state, "", url);
  }, []);

  const setView = useCallback((next: View, trigger?: HTMLElement) => {
    if (next === (pending.current?.target ?? current.current)) return;
    clearTimers();

    const reducedMotion = window.matchMedia?.(motionPreference).matches ?? false;
    const timing = reducedMotion ? transitionTiming.reduced : transitionTiming.full;
    const change: ViewChange = {
      target: next,
      id: ++sequence.current,
      reducedMotion,
      phase: "active",
      scrollX: pending.current?.scrollX ?? window.scrollX,
      scrollY: pending.current?.scrollY ?? window.scrollY,
      focus: trigger ?? pending.current?.focus,
    };
    pending.current = change;
    setTransition(change);

    timers.current = [
      window.setTimeout(() => {
        if (pending.current?.id === change.id && current.current !== next) updateView(next);
      }, timing.swap),
      window.setTimeout(() => {
        if (pending.current?.id === change.id) {
          setTransition({ ...change, phase: "leaving" });
        }
      }, timing.leave),
      window.setTimeout(() => {
        if (pending.current?.id !== change.id) return;
        pending.current = undefined;
        timers.current = [];
        setTransition(undefined);
        restoreScroll(change);
        const focus = change.focus?.isConnected ? change.focus : findVisibleViewButton(next);
        if (focus?.isConnected && document.activeElement === document.body) {
          focus.focus({ preventScroll: true });
        }
      }, timing.end),
    ];
  }, [clearTimers, updateView]);

  useEffect(() => {
    const sync = () => {
      const next = getView();
      clearTimers();
      pending.current = undefined;
      setTransition(undefined);
      current.current = next;
      setCurrentView(next);
      persist(next);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => {
      clearTimers();
      pending.current = undefined;
      window.removeEventListener("popstate", sync);
    };
  }, [clearTimers]);

  const busy = Boolean(transition);
  useLayoutEffect(() => {
    if (!busy) return;
    let main: HTMLElement | null = null;
    let previous: string | null = null;
    const restore = () => {
      if (!main) return;
      if (previous === null) main.removeAttribute("aria-busy");
      else main.setAttribute("aria-busy", previous);
    };
    const mark = () => {
      const root = document.querySelector("main");
      if (root === main) return;
      restore();
      main = root;
      previous = root?.getAttribute("aria-busy") ?? null;
      root?.setAttribute("aria-busy", "true");
    };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      restore();
    };
  }, [busy]);

  useLayoutEffect(() => {
    const change = pending.current;
    if (change) restoreScroll(change);
  }, [view]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!event.altKey || !event.shiftKey || event.code !== "KeyM" || event.repeat || event.defaultPrevented) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      const intended = pending.current?.target ?? current.current;
      const focused = document.activeElement;
      const next = intended === "human" ? "machine" : "human";
      const trigger = focused instanceof HTMLElement && focused.matches('[data-action="set-view"]')
        ? focused
        : findVisibleViewButton(next);
      setView(next, trigger);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [setView]);
  return (
    <ViewContext.Provider value={{ view, setView }}>
      {children}
      {transition && (
        <ViewTransitionLoader
          key={transition.id}
          direction={directions[transition.target]}
          phase={transition.phase}
          reducedMotion={transition.reducedMotion}
        />
      )}
    </ViewContext.Provider>
  );
}

export function AgentViewSwitch({ className }: { className?: string }) {
  const context = useContext(ViewContext);
  if (!context) return null;
  function preload(next: View) {
    if (context?.view !== next && !window.matchMedia?.(motionPreference).matches) {
      preloadViewTransition(directions[next]);
    }
  }
  return (
    <div role="group" aria-label="Content view" className={cn("inline-flex shrink-0 items-center rounded-full border border-border bg-background p-0.5 font-mono text-[10px]", className)}>
      {(["human", "machine"] as const).map((view) => (
        <button key={view} type="button" aria-pressed={context.view === view} data-state={context.view === view ? "active" : "inactive"}
          aria-keyshortcuts="Alt+Shift+M"
          {...agentAction("set-view", `${view === "human" ? "Human" : "Machine"} view`, { view })}
          className="min-h-7 rounded-full px-2 capitalize text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-1"
          onPointerEnter={() => preload(view)}
          onFocus={() => preload(view)}
          onClick={(event) => context.setView(view, event.currentTarget)}>
          {view}
        </button>
      ))}
    </div>
  );
}

export type AgentPageFallbackData = { path: string; data: AgentReadableData };

export function AgentPageFallback({ path, children, initial }: { path: string; children: ReactNode; initial?: AgentPageFallbackData }) {
  const view = useContext(ViewContext)?.view;
  const [loaded, setLoaded] = useState<AgentPageFallbackData>();
  const composed = isComposedAgentPage(path);
  const document = initial?.path === path ? initial : loaded?.path === path ? loaded : undefined;
  useEffect(() => {
    if (view !== "machine" || composed || document) return;
    const controller = new AbortController();
    fetch(`${path.replace(/\/$/, "")}.json`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value: unknown) => {
        if (controller.signal.aborted || !value || typeof value !== "object") return;
        const { title, description, markdown, url } = value as Record<string, unknown>;
        if (typeof title !== "string" || typeof url !== "string" || typeof markdown !== "string") return;
        const data = { id: "page-document", title, url, markdown, description: typeof description === "string" ? description : undefined };
        if (validData(data, "Action")) setLoaded({ path, data });
      })
      .catch(() => { /* The server-rendered page remains available. */ });
    return () => controller.abort();
  }, [path, view, composed, document]);
  if (view !== "machine" || composed || !document) return children;
  return (
    <main className="page-shell px-4 py-8">
      <AgentReadable as="article" schema="Action" data={document.data} />
    </main>
  );
}

const schemaTypes = { Person: "Person", Project: "CreativeWork", BlogPosting: "BlogPosting", ContactPage: "ContactPage", Action: "Action" } as const;
const formats = ["MD", "JSON", "JSON-LD"] as const;
type Format = (typeof formats)[number];

function validData(data: AgentReadableData, schema: AgentSchema) {
  try {
    return Object.hasOwn(schemaTypes, schema) && /^[a-zA-Z][\w-]*$/.test(data.id) &&
      typeof data.title === "string" && !!data.title.trim() &&
      typeof data.url === "string" && ["http:", "https:"].includes(new URL(data.url, SITE_URL).protocol) &&
      [data.description, data.markdown, data.date].every((value) => value === undefined || typeof value === "string") &&
      (data.tags === undefined || (Array.isArray(data.tags) && data.tags.every((tag) => typeof tag === "string")));
  } catch { return false; }
}

function markdown(data: AgentReadableData) {
  const fields = Object.entries(data.fields ?? {}).flatMap(([label, value]) =>
    value == null ? [] : [`- **${label}:** ${typeof value === "string" ? value : JSON.stringify(value)}`],
  );
  return [
    `# ${data.title}`,
    data.description,
    data.date && `- **Date:** ${data.date}`,
    data.tags?.length && `- **Tags:** ${data.tags.join(", ")}`,
    ...fields,
    data.markdown,
  ].filter(Boolean).join("\n\n");
}

function Readable({ data, schema, view: override, as: Tag = "section", className, children, dateTime }: {
  data: AgentReadableData; schema: AgentSchema; view?: View;
  as?: "section" | "article" | "nav" | "div" | "footer" | "time";
  className?: string; children?: ReactNode; dateTime?: string;
}) {
  const context = useContext(ViewContext);
  const view = override ?? context?.view ?? "human";
  const block = useRef<HTMLElement | null>(null);
  const height = useRef(0);
  useEffect(() => {
    if (view !== "human" || !block.current) return;
    const element = block.current;
    const measure = () => { height.current = element.getBoundingClientRect().height; };
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(element);
    return () => observer.disconnect();
  }, [view]);
  if (!validData(data, schema)) return <Tag id={data.id} className={className} dateTime={dateTime}>{children}</Tag>;
  const absolute = new URL(data.url, SITE_URL).href;
  const structured = {
    name: data.title, description: data.description, url: absolute, ...data.structuredData,
    "@context": "https://schema.org", "@type": data.structuredData?.["@type"] ?? schemaTypes[schema],
    "@id": `${absolute.split("#")[0]}#${data.id}`,
  };
  return (
    <Tag ref={(element: HTMLElement | null) => { block.current = element; }} id={data.id} dateTime={dateTime} data-agent-id={data.id} data-agent-type={schema} data-state={view}
      className={className} style={view === "machine" && height.current ? { blockSize: height.current, overflowY: "auto" } : undefined}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structured) }} />
      {view === "machine" && Tag !== "time" ? <MachinePanel data={data} schema={schema} structured={structured} /> : children}
    </Tag>
  );
}

function MachinePanel({ data, schema, structured }: { data: AgentReadableData; schema: AgentSchema; structured: object }) {
  const [format, setFormat] = useState<Format>("MD");
  const [status, setStatus] = useState("");
  const id = useId();
  const { structuredData, ...machineData } = data;
  void structuredData;
  const output = format === "JSON" ? JSON.stringify(machineData, null, 2) :
    format === "JSON-LD" ? JSON.stringify(structured, null, 2) : markdown(data);
  const path = new URL(data.url, SITE_URL).pathname.replace(/\/$/, "") || "/index";
  async function copy() {
    try { await navigator.clipboard.writeText(output); setStatus("Copied"); }
    catch { setStatus("Copy unavailable"); }
  }
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-md border border-border bg-background text-xs text-foreground">
      <header className="relative grid gap-2 border-b border-border bg-muted/30 px-3 py-3 sm:px-4">
        <div aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-full w-8 border-l border-border bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--border)_5px_6px)] opacity-60 sm:w-12" />
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pr-9 font-mono text-muted-foreground sm:pr-12">
          <span className="rounded-sm border border-border bg-background px-1.5 py-0.5 font-medium text-foreground">{schema}</span>
          <code className="min-w-0 [overflow-wrap:anywhere]">#{data.id}</code>
        </div>
        <h2 className="min-w-0 pr-9 font-sans text-base leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] sm:pr-12">{data.title}</h2>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2 font-mono sm:px-4">
        <div role="tablist" aria-label="Machine formats" className="inline-flex flex-wrap gap-1">
          {formats.map((item, index) => (
            <button key={item} type="button" role="tab" id={`${id}-${item}`} aria-selected={format === item}
              aria-controls={`${id}-panel`} tabIndex={format === item ? 0 : -1} data-state={format === item ? "active" : "inactive"}
              {...agentAction("set-format", item, { format: item })}
              onKeyDown={(event) => {
                const next = event.key === "ArrowRight" ? (index + 1) % formats.length : event.key === "ArrowLeft" ? (index + formats.length - 1) % formats.length : event.key === "Home" ? 0 : event.key === "End" ? formats.length - 1 : -1;
                if (next < 0) return;
                event.preventDefault();
                setFormat(formats[next]);
                setStatus("");
                document.getElementById(`${id}-${formats[next]}`)?.focus();
              }}
              className="min-h-8 rounded-sm border border-border px-2 text-muted-foreground hover:bg-muted hover:text-foreground aria-selected:border-foreground aria-selected:bg-foreground aria-selected:font-semibold aria-selected:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={() => { setFormat(item); setStatus(""); }}>{item}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground" aria-label="Estimated tokens">~{Math.ceil(new TextEncoder().encode(output).length / 4)} tokens</span>
          <button type="button" {...agentAction("copy", `Copy ${format}`, { format })}
            className="min-h-8 rounded-sm border border-border px-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" onClick={copy}>Copy</button>
        </div>
      </div>
      <pre id={`${id}-panel`} tabIndex={0} role="tabpanel" aria-labelledby={`${id}-${format}`}
        className="m-0 max-h-96 overflow-auto px-3 py-4 font-mono whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4">{output}</pre>
      <footer className="flex flex-wrap items-center justify-between gap-x-4 border-t border-border bg-muted/30 px-3 py-1 font-mono text-muted-foreground sm:px-4">
        <nav aria-label="Machine downloads" className="flex flex-wrap gap-x-4">
          <AgentLink href={`${path}.md`} label="Markdown export" action="open-markdown" className="inline-flex min-h-8 items-center underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">.md</AgentLink>
          <AgentLink href={`${path}.json`} label="JSON export" action="open-json" className="inline-flex min-h-8 items-center underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">.json</AgentLink>
          <AgentLink href="/llms.txt" label="Agent content index" action="open-index" className="inline-flex min-h-8 items-center underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">llms.txt</AgentLink>
        </nav>
        <span aria-live="polite">{status}</span>
      </footer>
    </div>
  );
}

export function AgentLink({ href, label, action = "navigate", ...props }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: LinkProps["href"] & string; label: string; action?: string }) {
  return <Link href={href} {...props} {...agentAction(action, label, { href })} />;
}

export const AgentReadable = Object.assign(Readable, {
  Heading: (props: HTMLAttributes<HTMLHeadingElement>) => <h2 {...props} />,
  Meta: (props: HTMLAttributes<HTMLParagraphElement>) => <p {...props} />,
  List: (props: HTMLAttributes<HTMLUListElement>) => <ul {...props} />,
  Link: AgentLink,
});
