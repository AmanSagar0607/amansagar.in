"use client";

import { useEffect, useState } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { CodeBlockCommand } from "@/components/ui/code-block-command";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE_URL } from "@/lib/site-url";

type ManualFiles = {
  dependencies: string[];
  files: { path: string; content: string }[];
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
    <div className="grid min-w-0 gap-4 text-sm">
      {packages && (
        <div className="grid min-w-0 gap-2">
          <h4 className="font-medium">Install dependencies</h4>
          <CodeBlockCommand commands={{
            npm: `npm install ${packages}`,
            pnpm: `pnpm add ${packages}`,
            yarn: `yarn add ${packages}`,
            bun: `bun add ${packages}`,
          }} />
        </div>
      )}
      <p className="text-muted-foreground">Copy these files into your components directory in a Next.js project with shadcn and Tailwind CSS. Use your own image paths for avatar and logo props in the usage example.</p>
      {item.files.map(({ path, content }) => (
        <div key={path} className="grid min-w-0 gap-2">
          <h4 className="break-all font-mono text-xs">{path}</h4>
          <CodeBlock className="max-h-72 overflow-auto text-xs" tabIndex={0} aria-label={path}>{content}</CodeBlock>
        </div>
      ))}
    </div>
  );
}

export function ComponentInstallation({ title, sourceFile }: { title: string; sourceFile: string }) {
  const filename = sourceFile.split("/").at(-1)?.replace(/\.tsx$/, ".json");
  const path = `/r/${filename}`;
  const command = `shadcn@latest add ${SITE_URL}${path}`;

  return (
    <Tabs defaultValue="command" className="min-w-0 gap-3 rounded-lg p-2">
      <TabsList aria-label="Installation method" className="h-auto max-w-full flex-wrap self-start">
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
        <CodeBlock className="w-full whitespace-pre-wrap break-words text-xs leading-relaxed">{[
          `Install ${title} in this Next.js project using the Aman Sagar shadcn registry.`,
          "Check the Tailwind and shadcn setup and use the project’s package manager. Run:",
          `npx ${command}`,
          "Review any file conflicts before overwriting existing code. Verify the installed files and run the project’s type check.",
        ].join("\n\n")}</CodeBlock>
      </TabsContent>
      <TabsContent value="manual" className="min-w-0"><ManualInstallation path={path} /></TabsContent>
    </Tabs>
  );
}
