"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ComponentDetailsProps = {
  title: string;
  description: string;
  sourceUrl: string;
  preview: ReactNode;
  designPrompt?: string;
  documentation: ReactNode;
};

export function ComponentDetails({
  title,
  description,
  sourceUrl,
  preview,
  designPrompt,
  documentation,
}: ComponentDetailsProps) {
  return (
    <main className="component-page page-shell min-w-0 space-y-6 px-4 pb-12 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
        <div className="min-w-0 space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
        </div>
        <Button asChild size="sm" variant="outline" className="rounded-full">
          <a href={sourceUrl} target="_blank" rel="noreferrer">
            View source <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
        </Button>
      </header>
      <Tabs defaultValue="preview" className="min-w-0 gap-4">
        <TabsList aria-label={title + " view"} className="h-auto w-fit max-w-full flex-wrap rounded-lg">
          <TabsTrigger value="preview" className="rounded-full">Preview</TabsTrigger>
          <TabsTrigger value="code" className="rounded-full">Code</TabsTrigger>
          {designPrompt && <TabsTrigger value="design" className="rounded-full">Design prompt</TabsTrigger>}
        </TabsList>
        <TabsContent value="preview" className="min-w-0">{preview}</TabsContent>
        <TabsContent value="code" className="min-w-0">{documentation}</TabsContent>
        {designPrompt && (
          <TabsContent value="design" className="min-w-0">
            <CodeBlock heading="Design prompt" wrap className="text-xs leading-relaxed">{designPrompt}</CodeBlock>
          </TabsContent>
        )}
      </Tabs>
      <p className="studio-all"><Link href="/components">All components</Link></p>
    </main>
  );
}
