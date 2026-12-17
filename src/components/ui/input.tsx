"use client";

import * as React from "react";
import { LiquiGlass } from "@liqui-design/glass";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const checkable = type === "checkbox" || type === "radio";
  const control = (
    <input
      data-slot="input"
      type={type}
      className={cn(
        checkable
          ? "size-4 shrink-0 accent-primary disabled:cursor-not-allowed disabled:opacity-50"
          : "border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive flex h-10 w-full min-w-0 rounded-md border px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
  if (checkable || type === "file" || type === "hidden" || type === "range" || type === "color") return control;
  return (
    <LiquiGlass radius={10} bezel={5} refraction={20} frost={0.45}
      className="min-w-0 w-full" contentClassName="w-full [&>input]:border-transparent [&>input]:bg-transparent">
      {control}
    </LiquiGlass>
  );
}
export { Input };
