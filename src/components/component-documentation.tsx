"use client";

import { ChevronDown } from "@/components/icons";
import { ComponentInstallation } from "@/components/component-installation";
import { CodeBlock } from "@/components/ui/code-block";

const licenseUrl = "https://github.com/AmanSagar0607/amansagar.in/blob/main/LICENSE";

export function ComponentDocumentation({ title, sourceFile, sourceUrl, usage, explanation, accessibility, api }: {
  title: string;
  sourceFile: string;
  sourceUrl: string;
  usage: string;
  explanation: string;
  accessibility: string;
  api: {
    name: string;
    props: { name: string; type: string; default: string; detail?: string }[];
  };
}) {
  return (
    <article className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 text-sm sm:gap-7">
      <section className="grid min-w-0 gap-3">
        <h3 className="font-semibold">Installation</h3>
        <ComponentInstallation title={title} sourceFile={sourceFile} />
      </section>
      <section className="grid min-w-0 gap-3">
        <h3 className="font-semibold">Usage</h3>
        <p className="leading-relaxed text-muted-foreground">{explanation}</p>
        <CodeBlock heading={api.name} highlight tabIndex={0}>{usage}</CodeBlock>
      </section>
      <section className="grid min-w-0 gap-3">
        <h3 className="font-semibold">API reference</h3>
        <div className="min-w-0 overflow-hidden rounded-lg border">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)_1rem] gap-2 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <span>Prop</span><span>Type</span><span>Default</span>
          </div>
          {api.props.map((prop) => (
            <details key={prop.name} className="group border-t">
              <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)_1rem] items-center gap-2 px-3 py-2.5 font-mono text-xs [overflow-wrap:anywhere] hover:bg-muted/30 [&::-webkit-details-marker]:hidden">
                <span>{prop.name}</span>
                <span className="truncate text-muted-foreground">{prop.type}</span>
                <span className="truncate text-muted-foreground">{prop.default}</span>
                <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground group-open:rotate-180" />
              </summary>
              <div className="grid gap-1.5 bg-muted/25 px-3 py-2.5 text-xs [overflow-wrap:anywhere]">
                <code>{prop.name}: {prop.type}</code>
                {prop.default !== "—" && <span className="text-muted-foreground">Default <code>{prop.default}</code></span>}
                {prop.detail && <p className="text-muted-foreground">{prop.detail}</p>}
              </div>
            </details>
          ))}
        </div>
      </section>
      <footer className="grid gap-2 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
        <p>{accessibility}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <a href={licenseUrl} className="underline underline-offset-2">MIT License</a>
          <a href={sourceUrl} className="underline underline-offset-2">Source on GitHub</a>
        </div>
      </footer>
    </article>
  );
}
