"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ComponentDetailsProps = {
  title: string;
  description: string;
  preview: ReactNode;
  designPrompt?: string;
  sourceUrl: string;
  sourceFile: string;
  trigger?: ReactNode;
  documentation: ReactNode;
  topics?: readonly { id: string; label: string }[];
};

export function ComponentDetails({
  title,
  description,
  preview,
  designPrompt,
  sourceUrl,
  sourceFile,
  trigger,
  documentation,
  topics,
}: ComponentDetailsProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Open ${title} details`}
          title={`Open ${title} details`}
          className="size-10 shrink-0 rounded-full bg-background text-muted-foreground motion-safe:transition-[color,transform] group-hover/card:text-foreground group-focus-within/card:text-foreground motion-safe:hover:scale-105"
        >
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Button>}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-5xl gap-0 overflow-hidden p-0 motion-reduce:animate-none sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)] sm:max-w-5xl">
        <ScrollArea type="scroll" className="min-w-0" viewportClassName="max-h-[calc(100dvh-1rem-2px)] sm:max-h-[calc(100dvh-3rem-2px)] [&>div]:!block">
        <div className="grid min-w-0 items-start gap-3 p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="relative min-w-0 lg:sticky lg:top-0 lg:col-start-2 lg:row-start-1 lg:grid lg:gap-3">
          <DialogClose asChild>
            <Button type="button" variant="outline" size="icon" className="absolute top-3 right-3 size-11 rounded-full lg:static lg:justify-self-end" aria-label={`Close ${title} details`}>
              <X aria-hidden="true" className="size-5" />
            </Button>
          </DialogClose>
          <section className="rounded-xl border bg-muted/35 p-4">
            <DialogTitle className="flex min-h-9 items-center pr-12 [overflow-wrap:anywhere] lg:min-h-0 lg:pr-0">{title}</DialogTitle>
            <DialogDescription className="mt-2 leading-relaxed">{description}</DialogDescription>
            <p className="mt-3 break-all font-mono text-xs text-muted-foreground">{sourceFile}</p>
            <Button asChild size="sm" className="mt-4 rounded-full">
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                View source <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            </Button>
          </section>
          {topics && <nav aria-label="On this page" className="hidden rounded-xl border p-3 text-xs lg:grid lg:gap-2">{topics.map(({ id, label }) => <button type="button" key={id} className="text-left text-muted-foreground hover:text-foreground" onClick={(event) => event.currentTarget.closest("[role=dialog]")?.querySelector(`[data-doc-section="${id}"]`)?.scrollIntoView({ block: "start" })}>{label}</button>)}</nav>}
        </div>
        <Tabs defaultValue="preview" className="min-w-0 gap-3 lg:col-start-1 lg:row-start-1">
          <TabsList aria-label={`${title} view`} className="h-auto min-w-0 max-w-full flex-wrap self-start rounded-xl">
            <TabsTrigger value="preview" className="rounded-full">Preview</TabsTrigger>
            <TabsTrigger value="code" className="rounded-full">Code</TabsTrigger>
            {designPrompt && <TabsTrigger value="design" className="rounded-full">Design prompt</TabsTrigger>}
          </TabsList>
          <TabsContent value="preview" className="min-w-0">{preview}</TabsContent>
          <TabsContent value="code" className="min-w-0">
            {documentation}
          </TabsContent>
          {designPrompt && (
            <TabsContent value="design" className="min-w-0">
              <CodeBlock heading="Design prompt" wrap className="text-xs leading-relaxed">{designPrompt}</CodeBlock>
            </TabsContent>
          )}
        </Tabs>
        </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
