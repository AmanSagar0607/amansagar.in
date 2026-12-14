"use client";

import { useEffect, useState } from "react";
import ClaudeMark from "@thesvg/react/claude";
import CursorMark from "@thesvg/react/cursor";
import CodexMark from "@thesvg/react/codex-openai";
import OpenCodeMark from "@thesvg/react/opencode";
import { CodeBlock } from "@/components/ui/code-block";
import { CodeBlockCommand } from "@/components/ui/code-block-command";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE_URL } from "@/lib/site-url";

function PromptAgentMarks() {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground" role="group" aria-label="Coding agents">
      <span role="img" aria-label="Claude Code" title="Claude Code">
        <ClaudeMark className="size-3.5" aria-hidden="true" />
      </span>
      <span role="img" aria-label="Cursor" title="Cursor">
        <CursorMark variant="mono" className="size-3.5" aria-hidden="true" />
      </span>
      <span role="img" aria-label="Codex" title="Codex">
        <CodexMark variant="mono" className="size-3.5" aria-hidden="true" />
      </span>
      <span role="img" aria-label="OpenCode" title="OpenCode">
        <OpenCodeMark variant="mono" className="size-3.5" aria-hidden="true" />
      </span>
    </div>
  );
}

type ManualFiles = {
  dependencies: string[];
  files: { path: string; content: string; target?: string }[];
};

function ManualInstallation({ path }: { path: string }) {
  const [item, setItem] = useState<ManualFiles>();
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Registry item unavailable");
        return response.json();
      })
      .then(setItem)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [path]);

  if (error) return <p className="text-sm text-muted-foreground">Couldn’t load the files. Reopen Manual to try again.</p>;
  if (!item) return <p role="status" className="text-sm text-muted-foreground">Loading installation files…</p>;

  const packages = item.dependencies.join(" ");
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 text-sm">
      {packages && (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
          <h4 className="font-medium">Install dependencies</h4>
          <CodeBlockCommand commands={{
            npm: `npm install ${packages}`,
            pnpm: `pnpm add ${packages}`,
            yarn: `yarn add ${packages}`,
            bun: `bun add ${packages}`,
          }} />
        </div>
      )}
      <p className="text-muted-foreground">Copy each file to the path shown. Place component files in your project’s components directory.</p>
      {item.files.map(({ path, content, target = path }) => (
        <CodeBlock key={path} heading={target} highlight className="text-xs" tabIndex={0} aria-label={target}>{content}</CodeBlock>
      ))}
    </div>
  );
}

export function ComponentInstallation({ title, sourceFile }: { title: string; sourceFile: string }) {
  const filename = sourceFile.split("/").at(-1)?.replace(/\.tsx$/, ".json");
  const path = `/r/${filename}`;
  const command = `shadcn@latest add ${SITE_URL}${path}`;

  return (
    <Tabs defaultValue="command" className="min-w-0 gap-3">
      <TabsList aria-label="Installation method" className="h-auto w-fit min-w-0 max-w-full flex-wrap self-start">
        <TabsTrigger value="command">Command</TabsTrigger>
        <TabsTrigger value="prompt">Prompt</TabsTrigger>
        <TabsTrigger value="manual">Manual</TabsTrigger>
      </TabsList>
      <TabsContent value="command" className="min-w-0">
        <CodeBlockCommand commands={{
          npm: `npx ${command}`,
          pnpm: `pnpm dlx ${command}`,
          yarn: `yarn dlx ${command}`,
          bun: `bunx --bun ${command}`,
        }} />
        <p className="mt-2 text-xs text-muted-foreground">Run this from the root of a Next.js project set up with shadcn and Tailwind CSS.</p>
      </TabsContent>
      <TabsContent value="prompt" className="min-w-0">
        <CodeBlock heading="Prompt" headerAccessory={<PromptAgentMarks />} wrap className="text-xs leading-relaxed">{`Install ${title} from ${SITE_URL}${path} in this project using its package manager. Review any file conflicts before overwriting.`}</CodeBlock>
      </TabsContent>
      <TabsContent value="manual" className="min-w-0"><ManualInstallation path={path} /></TabsContent>
    </Tabs>
  );
}
