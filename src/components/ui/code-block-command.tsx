/*
Adapted from @ncdai/code-block-command (https://chanhdai.com/components/code-block-command).

MIT License

Copyright (c) 2026 Chánh Đại

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
"use client";

import BunIcon from "@thesvg/react/bun";
import NpmIcon from "@thesvg/react/npm";
import PnpmIcon from "@thesvg/react/pnpm";
import YarnIcon from "@thesvg/react/yarn";
import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CopyCodeButton } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const storageKey = "portfolio-package-manager";
const managers = ["pnpm", "yarn", "npm", "bun"] as const;
type PackageManager = (typeof managers)[number];
const managerIcons = { pnpm: PnpmIcon, yarn: YarnIcon, npm: NpmIcon, bun: BunIcon };

export type PackageCommands = Record<PackageManager, string>;

export function CodeBlockCommand({ commands }: { commands: PackageCommands }) {
  const [manager, setManager] = useState<PackageManager>("npm");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      const preference = managers.find((name) => name === saved);
      if (preference) setManager(preference);
    } catch { /* Storage is optional. */ }
  }, []);

  function selectManager(value: string) {
    setManager(value as PackageManager);
    try { localStorage.setItem(storageKey, value); } catch { /* Storage is optional. */ }
  }

  const ManagerIcon = managerIcons[manager];

  return (
    <Tabs value={manager} onValueChange={selectManager} className="w-full min-w-0 max-w-full gap-0 overflow-hidden rounded-xl border bg-muted/40">
      <div className="flex min-w-0 items-center justify-between gap-1 border-b px-1.5 sm:px-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <ManagerIcon variant="mono" aria-hidden="true" data-manager-icon={manager} className="size-4 shrink-0 text-muted-foreground" />
          <TabsList aria-label="Package manager" className="h-auto min-h-10 w-auto min-w-0 flex-wrap justify-start gap-0 rounded-none bg-transparent p-0 font-mono">
            {managers.map((name) => (
              <TabsTrigger
                key={name}
                value={name}
                className="relative h-full rounded-none border-0 px-2 text-xs shadow-none focus-visible:ring-inset data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:after:absolute data-[state=active]:after:inset-x-1 data-[state=active]:after:bottom-0 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-foreground"
              >
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <CopyCodeButton getText={() => commands[manager]} />
      </div>

      {managers.map((name) => (
        <TabsContent key={name} value={name} className="min-w-0 bg-background/50">
          <ScrollArea type="scroll" horizontal className="w-full min-w-0" viewportClassName="overscroll-x-contain">
            <pre tabIndex={0} aria-label={`${name} command`} className="m-0 p-3 text-xs leading-relaxed sm:p-4">
              <code className="font-mono">{commands[name]}</code>
            </pre>
          </ScrollArea>
        </TabsContent>
      ))}
    </Tabs>
  );
}
