"use client";

import { useRef, type ReactNode } from "react";
import { ArrowUpRight, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ComponentDetailsProps = {
  title: string;
  description: string;
  sourceFile: string;
  sourceUrl: string;
  preview: ReactNode;
  designPrompt?: string;
  trigger?: ReactNode;
  documentation: ReactNode;
};

export function ComponentDetails({
  title,
  description,
  sourceFile,
  sourceUrl,
  preview,
  designPrompt,
  trigger,
  documentation,
}: ComponentDetailsProps) {
  const scrollArea = useRef<HTMLDivElement>(null);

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
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-4xl gap-0 overflow-hidden p-0 motion-reduce:animate-none sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)] sm:max-w-4xl">
        <ScrollArea ref={scrollArea} type="scroll" className="min-w-0" viewportClassName="max-h-[calc(100dvh-1rem-2px)] sm:max-h-[calc(100dvh-3rem-2px)] [&>div]:!block">
          <Tabs
            defaultValue="preview"
            onValueChange={() => scrollArea.current?.querySelector("[data-slot=scroll-area-viewport]")?.scrollTo({ top: 0 })}
            className="mx-auto min-w-0 max-w-3xl gap-4 px-3 pb-5 sm:gap-5 sm:px-6 sm:pb-6">
            <header className="sticky top-0 z-20 flex min-w-0 items-start justify-between gap-2 border-b bg-background py-3 sm:items-center sm:py-4">
              <TabsList aria-label={`${title} view`} className="h-auto w-fit min-w-0 max-w-full flex-wrap rounded-lg">
                <TabsTrigger value="preview" className="rounded-full">Preview</TabsTrigger>
                <TabsTrigger value="code" className="rounded-full">Code</TabsTrigger>
                {designPrompt && <TabsTrigger value="design" className="rounded-full">Design prompt</TabsTrigger>}
              </TabsList>
              <DialogClose asChild>
                <Button type="button" variant="outline" size="icon" className="size-11 shrink-0 rounded-full border-border/70 bg-muted/50 hover:bg-muted" aria-label={`Close ${title} details`}>
                  <X aria-hidden="true" className="size-5" />
                </Button>
              </DialogClose>
            </header>
            <section className="grid min-w-0 gap-3 rounded-xl border bg-muted/25 p-3 sm:p-4">
              <div className="min-w-0">
                <DialogTitle className="text-lg leading-tight font-semibold [overflow-wrap:anywhere] sm:text-xl">{title}</DialogTitle>
                <DialogDescription className="mt-1 text-xs leading-relaxed sm:text-sm">{description}</DialogDescription>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <code className="break-all text-xs text-muted-foreground">{sourceFile}</code>
                <Button asChild size="sm" variant="outline" className="rounded-full">
                  <a href={sourceUrl} target="_blank" rel="noreferrer">
                    View source <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </a>
                </Button>
              </div>
            </section>
            <TabsContent value="preview" className="min-w-0">{preview}</TabsContent>
            <TabsContent value="code" className="min-w-0">{documentation}</TabsContent>
            {designPrompt && (
              <TabsContent value="design" className="min-w-0">
                <CodeBlock heading="Design prompt" wrap className="text-xs leading-relaxed">{designPrompt}</CodeBlock>
              </TabsContent>
            )}
          </Tabs>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
