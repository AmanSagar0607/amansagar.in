"use client";

import * as React from "react";
import { LiquiGlass } from "@liqui-design/glass";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <LiquiGlass material="frost" radius={10} frost={0.45} className="min-w-0 w-full" contentClassName="w-full">
    <textarea data-slot="textarea" className={cn("border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive flex min-h-20 w-full rounded-md border px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />
  </LiquiGlass>;
}
export { Textarea };
