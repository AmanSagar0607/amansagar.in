"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ComponentInstallation } from "@/components/component-installation";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE_URL } from "@/lib/site-url";

export const documentationTopics = [
  { id: "features", label: "Features" },
  { id: "installation", label: "Installation" },
  { id: "usage", label: "Usage" },
  { id: "api", label: "API reference" },
  { id: "examples", label: "Examples" },
  { id: "accessibility", label: "Accessibility" },
  { id: "license", label: "License and usage" },
  { id: "source", label: "Source" },
];

export function DocumentationExample({ title, code, children }: { title: string; code: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-2">
      <h4 className="text-sm font-medium">{title}</h4>
      <Tabs defaultValue="preview" className="min-w-0 gap-0 overflow-hidden rounded-xl border">
        <TabsList aria-label={title} className="min-w-0 rounded-none">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <TabsContent value="preview" className="flex min-w-0 flex-col items-center gap-2 p-4">{children}</TabsContent>
        <TabsContent value="code" className="min-w-0 p-2"><CodeBlock highlight>{code}</CodeBlock></TabsContent>
      </Tabs>
    </div>
  );
}

export function DocumentationSection({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section data-doc-section={id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 border-t py-4">
      <h3 className="font-semibold">{documentationTopics.find((topic) => topic.id === id)?.label ?? id}</h3>
      {children}
    </section>
  );
}

export type ComponentBuild = { hash?: string; date?: string; stack: string };

export type DocumentationNeighbor = { id: string; title: string };

export function DocumentationFooter({ id, build, sourceUrl, previous, next }: {
  id: string;
  build: ComponentBuild;
  sourceUrl: string;
  previous?: DocumentationNeighbor;
  next?: DocumentationNeighbor;
}) {
  const feedbackKey = `${id}-docs-feedback`;
  const [vote, setVote] = useState<"Yes" | "No">();

  useEffect(() => {
    try {
      const value = localStorage.getItem(feedbackKey);
      if (value === "Yes" || value === "No") setVote(value);
    } catch { /* Storage is optional. */ }
  }, [feedbackKey]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-t py-3">
        <span>Was this helpful?</span>
        {(["Yes", "No"] as const).map((answer) => <Button key={answer} size="sm" variant="outline" aria-pressed={vote === answer} onClick={() => { setVote(answer); try { localStorage.setItem(feedbackKey, answer); } catch { /* Storage is optional. */ } }}>{answer}</Button>)}
        {vote && <span role="status" className="text-xs text-muted-foreground">Saved on this device.</span>}
      </div>
      <nav aria-label="Adjacent components" className="flex flex-wrap justify-between gap-2 border-t py-3">
        {[previous, next].map((item, index) => item && <DialogClose asChild key={item.id}><a className="underline" href={`#${item.id}`}>{index === 0 ? `← ${item.title}` : `${item.title} →`}</a></DialogClose>)}
      </nav>
      <footer className="space-y-1 border-t pt-3 font-mono text-xs text-muted-foreground">
        <p>{[build.hash, build.date, "MIT"].filter(Boolean).join(" · ")} · <a className="underline" href={sourceUrl}>Source</a></p>
        <p>{build.stack}</p>
      </footer>
    </>
  );
}
export function DocumentationHeader({ sourceFile }: { sourceFile: string }) {
  const path = `/r/${sourceFile.split("/").at(-1)?.replace(/\.tsx$/, ".json")}`;
  const [dependencies, setDependencies] = useState<string[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Registry unavailable");
        return response.json() as Promise<{ dependencies: string[] }>;
      })
      .then((item) => setDependencies(item.dependencies))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [path]);

  return (
    <>
      <DialogClose asChild><Link href="/components" className="mb-3 w-fit text-xs text-muted-foreground hover:text-foreground">← Components</Link></DialogClose>
      <dl className="mb-4 grid grid-cols-3 divide-x overflow-hidden rounded-lg border text-xs">
        <div className="min-w-0 space-y-1 p-2">
          <dt className="font-mono text-muted-foreground">Dependencies</dt>
          <dd className="[overflow-wrap:anywhere]">{dependencies ? dependencies.join(", ") || "No extra packages" : failed ? "See registry" : "Loading…"}</dd>
        </div>
        <div className="min-w-0 space-y-1 p-2">
          <dt className="font-mono text-muted-foreground">Registry</dt>
          <dd><a className="underline" href={`${SITE_URL}${path}`} target="_blank" rel="noreferrer">Registry JSON</a></dd>
        </div>
        <div className="min-w-0 space-y-1 p-2">
          <dt className="font-mono text-muted-foreground">Used by</dt>
          <dd>Component showcase</dd>
        </div>
      </dl>
    </>
  );
}

type ComponentApi = {
  name: string;
  props: { name: string; type: string; default: string }[];
};

export function ComponentDocumentation({ id, title, sourceFile, sourceUrl, usage, code, explanation, accessibility, example, api, build, previous, next }: {
  id: string;
  title: string;
  sourceFile: string;
  sourceUrl: string;
  usage: string;
  code: string | null;
  explanation: string;
  accessibility: string;
  example: ReactNode;
  api: ComponentApi;
  build: ComponentBuild;
  previous?: DocumentationNeighbor;
  next?: DocumentationNeighbor;
}) {
  return (
    <article className="grid min-w-0 grid-cols-[minmax(0,1fr)] text-sm">
      <DocumentationHeader sourceFile={sourceFile} />
      <DocumentationSection id="features">
        <p className="text-muted-foreground">{explanation}</p>
      </DocumentationSection>
      <DocumentationSection id="installation">
        <ComponentInstallation title={title} sourceFile={sourceFile} />
        <p className="text-xs text-muted-foreground">Use a Next.js project with Tailwind CSS and the shadcn <code>cn</code> helper in <code>@/lib/utils</code>.</p>
      </DocumentationSection>
      <DocumentationSection id="usage">
        <CodeBlock heading={api.name} highlight tabIndex={0}>{usage}</CodeBlock>
      </DocumentationSection>
      <DocumentationSection id="api">
        <div className="overflow-hidden rounded-lg border">
          <div className="grid grid-cols-[1fr_1.5fr_1fr] gap-2 bg-muted/50 p-2 text-xs font-medium"><span>Prop</span><span>Type</span><span>Default</span></div>
          {api.props.map((prop) => (
            <details key={prop.name} className="border-t">
              <summary className="grid cursor-pointer list-none grid-cols-[1fr_1.5fr_1fr] gap-2 p-2 font-mono text-xs [overflow-wrap:anywhere]">
                <span>{prop.name}</span>
                <span className="truncate text-muted-foreground">{prop.type}</span>
                <span>{prop.default} <span aria-hidden="true">⌄</span></span>
              </summary>
              <div className="px-2 pb-2">
                <CodeBlock heading={prop.name} wrap highlight className="text-xs">{`${prop.name}: ${prop.type}`}</CodeBlock>
              </div>
            </details>
          ))}
        </div>
      </DocumentationSection>
      <DocumentationSection id="examples">
        <DocumentationExample title={`${title} example`} code={usage}>{example}</DocumentationExample>
      </DocumentationSection>
      <DocumentationSection id="accessibility"><p className="text-muted-foreground">{accessibility}</p></DocumentationSection>
      <DocumentationSection id="license">
        <p className="text-muted-foreground">Free to use and modify under the <a className="underline" href="https://github.com/AmanSagar0607/amansagar.in/blob/main/LICENSE">MIT License</a>. Attribution is appreciated.</p>
      </DocumentationSection>
      <DocumentationSection id="source">
        {code ? <CodeBlock heading={sourceFile} highlight tabIndex={0}>{code}</CodeBlock> : <a href={sourceUrl} className="underline">View source on GitHub</a>}
      </DocumentationSection>
      <DocumentationFooter id={id} build={build} sourceUrl={sourceUrl} previous={previous} next={next} />
    </article>
  );
}
