"use client";

import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const managers = ["npm", "pnpm", "yarn", "bun"] as const;
type PackageManager = (typeof managers)[number];

export type PackageCommands = Record<PackageManager, string>;

export function CodeBlockCommand({ commands }: { commands: PackageCommands }) {
  return (
    <Tabs defaultValue="npm" className="min-w-0 rounded-xl border bg-muted/20 p-1">
      <TabsList aria-label="Package manager" className="h-auto flex-wrap justify-start rounded-none bg-transparent font-mono">
        {managers.map((name) => (
          <TabsTrigger
            key={name}
            value={name}
            className="min-h-9 rounded-none border-b-2 border-transparent px-2.5 text-xs data-[state=active]:border-b-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {managers.map((name) => (
        <TabsContent key={name} value={name} className="min-w-0">
          <CodeBlock className="bg-background text-xs">{commands[name]}</CodeBlock>
        </TabsContent>
      ))}
    </Tabs>
  );
}
