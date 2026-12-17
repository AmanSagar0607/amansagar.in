"use client";

import * as React from "react";
import { Tabs as Root, TabsList as List, TabsTab, TabsIndicator, TabsPanel } from "@/components/liqui/tabs";
import { cn } from "@/lib/utils";

function Tabs({ className, ...props }: React.ComponentProps<typeof Root>) {
  return <Root className={cn("flex flex-col gap-5", className)} {...props} />;
}

function TabsList({ className, children, ...props }: React.ComponentProps<typeof List>) {
  return <List data-slot="tabs-list" className={cn("w-max min-w-full", className)} {...props}>
    {children}
    <TabsIndicator />
  </List>;
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsTab>) {
  return <TabsTab data-slot="tabs-trigger" className={cn("min-h-9 px-3 text-sm", className)} {...props} />;
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPanel>) {
  return <TabsPanel className={cn("outline-none", className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
