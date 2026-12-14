"use client";

import Link, { type LinkProps } from "next/link";
import { createContext, useContext, useEffect, useId, useRef, useState, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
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

const ViewContext = createContext<{ view: View; setView: (view: View) => void } | null>(null);
const key = "agent-readable-view";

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
  function setView(next: View) {
    setCurrentView(next);
    persist(next);
    const url = new URL(window.location.href);
    url.searchParams.set("view", next);
    history.replaceState(history.state, "", url);
  }
  useEffect(() => {
    const sync = () => {
      const next = getView();
      setCurrentView(next);
      persist(next);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!event.altKey || !event.shiftKey || event.code !== "KeyM" || event.repeat || event.defaultPrevented) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      setView(view === "human" ? "machine" : "human");
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [view]);
  return <ViewContext.Provider value={{ view, setView }}>{children}</ViewContext.Provider>;
}

export function AgentViewSwitch({ className }: { className?: string }) {
  const context = useContext(ViewContext);
  if (!context) return null;
  return (
    <div role="group" aria-label="Content view" className={cn("inline-flex shrink-0 items-center rounded-full border border-border bg-background p-0.5 font-mono text-[10px]", className)}>
      {(["human", "machine"] as const).map((view) => (
        <button key={view} type="button" aria-pressed={context.view === view} data-state={context.view === view ? "active" : "inactive"}
          aria-keyshortcuts="Alt+Shift+M"
          {...agentAction("set-view", `${view === "human" ? "Human" : "Machine"} view`, { view })}
          className="min-h-7 rounded-full px-2 capitalize text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-1"
          onClick={() => context.setView(view)}>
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
      {view === "machine" && Tag !== "time" ? <MachinePanel data={data} structured={structured} /> : children}
    </Tag>
  );
}

function MachinePanel({ data, structured }: { data: AgentReadableData; structured: object }) {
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
    <div className="relative w-full min-w-0 overflow-hidden rounded-md border border-border bg-background p-3 font-mono text-xs text-foreground sm:p-4">
      <div aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-10 w-14 border-b border-l border-border bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--border)_5px_6px)] opacity-60" />
      <h2 className="relative mb-3 pr-14 font-sans text-base leading-tight font-semibold [overflow-wrap:anywhere]">{data.title}</h2>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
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
              className="min-h-8 rounded border border-transparent px-2 aria-selected:border-border aria-selected:bg-muted focus-visible:outline-2"
              onClick={() => { setFormat(item); setStatus(""); }}>{item}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground" aria-label="Estimated tokens">~{Math.ceil(new TextEncoder().encode(output).length / 4)} tokens</span>
          <button type="button" {...agentAction("copy", `Copy ${format}`, { format })}
            className="min-h-8 rounded border border-border px-2 hover:bg-muted focus-visible:outline-2" onClick={copy}>Copy</button>
        </div>
      </div>
      <pre id={`${id}-panel`} tabIndex={0} role="tabpanel" aria-labelledby={`${id}-${format}`}
        className="my-2 max-h-96 overflow-auto whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere] focus-visible:outline-2">{output}</pre>
      <span aria-live="polite" className="text-muted-foreground">{status}</span>
      <nav aria-label="Machine downloads" className="mt-2 flex flex-wrap gap-3 border-t border-border pt-2 text-muted-foreground">
        <AgentLink href={`${path}.md`} label="Markdown export" action="open-markdown" className="link-underline">.md</AgentLink>
        <AgentLink href={`${path}.json`} label="JSON export" action="open-json" className="link-underline">JSON</AgentLink>
        <AgentLink href="/llms.txt" label="Agent content index" action="open-index" className="link-underline">llms.txt</AgentLink>
      </nav>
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
