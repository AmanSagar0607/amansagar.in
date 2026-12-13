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
  trigger?: ReactNode;
  documentation: ReactNode;
};

export function ComponentDetails({
  title,
  description,
  preview,
  designPrompt,
  trigger,
  documentation,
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
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-4xl gap-0 overflow-hidden p-0 motion-reduce:animate-none sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)] sm:max-w-4xl">
        <ScrollArea type="scroll" className="min-w-0" viewportClassName="max-h-[calc(100dvh-1rem-2px)] sm:max-h-[calc(100dvh-3rem-2px)] [&>div]:!block">
          <div className="mx-auto grid min-w-0 max-w-3xl gap-4 px-3 pb-5 sm:gap-5 sm:px-6 sm:pb-6">
            <header className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b bg-background py-3 sm:py-4">
              <div className="min-w-0">
                <DialogTitle className="text-lg leading-tight font-semibold [overflow-wrap:anywhere] sm:text-xl">{title}</DialogTitle>
                <DialogDescription className="mt-1 text-xs leading-relaxed sm:text-sm">{description}</DialogDescription>
              </div>
              <DialogClose asChild>
                <Button type="button" variant="ghost" size="icon" className="size-10 shrink-0 rounded-full" aria-label={`Close ${title} details`}>
                  <X aria-hidden="true" className="size-5" />
                </Button>
              </DialogClose>
            </header>
            <Tabs defaultValue="preview" className="min-w-0 gap-4">
              <TabsList aria-label={`${title} view`} className="h-auto min-w-0 max-w-full flex-wrap self-start rounded-lg">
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
