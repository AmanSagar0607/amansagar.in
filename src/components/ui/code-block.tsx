"use client";

import { useEffect, useState, useRef } from "react";
import { Copy, Check, X } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface CodeBlockProps extends React.HTMLAttributes<HTMLPreElement> {
  children?: React.ReactNode;
}

export function CopyCodeButton({ getText, className }: { getText: () => string; className?: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const copyToClipboard = async (text: string): Promise<boolean> => {
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Try the selection-based fallback for browsers that deny clipboard access.
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    try {
      textarea.focus();
      textarea.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
    }
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(getText());
    setCopyState(copied ? "copied" : "error");
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyState("idle"), 2400);
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => void handleCopy()}
        className={cn("shrink-0 text-muted-foreground hover:text-foreground", className)}
        aria-label={copyState === "copied" ? "Code copied" : copyState === "error" ? "Copy failed" : "Copy code"}
      >
        {copyState === "copied" ? (
          <Check aria-hidden="true" className="h-3.5 w-3.5" />
        ) : copyState === "error" ? (
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        ) : (
          <Copy aria-hidden="true" className="h-3.5 w-3.5" />
        )}
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {copyState === "copied" ? "Code copied to clipboard." : copyState === "error" ? "Could not copy code to clipboard." : ""}
      </span>
    </>
  );
}

export function CodeBlock({ className, children, heading = "Code", ...props }: CodeBlockProps & { heading?: string }) {
  const preRef = useRef<HTMLPreElement>(null);

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-lg border bg-muted/40">
      <div className="flex min-w-0 items-center justify-between gap-2 border-b px-2.5">
        <span className="min-w-0 break-all font-mono text-xs text-muted-foreground">{heading}</span>
        <CopyCodeButton getText={() => preRef.current?.textContent ?? ""} />
      </div>
      <pre ref={preRef} className={cn("m-0 w-full min-w-0 max-w-full overflow-auto overscroll-x-contain p-3 text-sm", className)} {...props}>
        <code className="font-mono">{children}</code>
      </pre>
    </div>
  );
}
