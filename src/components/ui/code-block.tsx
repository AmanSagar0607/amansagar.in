"use client";

import { toast } from "@/components/ui/rare-toast";

import { useEffect, useState, useRef } from "react";
import { Copy, Check, X } from "@/components/icons";
import { cn } from "@/lib/utils";
import { agentAction } from "@/lib/agent-action";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface CodeBlockProps extends React.HTMLAttributes<HTMLPreElement> {
  children?: React.ReactNode;
}

export function CopyCodeButton({ getText, className, format = "code", label = "Copy code" }: {
  getText: () => string;
  className?: string;
  format?: string;
  label?: string;
}) {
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
    if (copied) toast.success("Copied to clipboard.");
    else toast.error("Could not copy to clipboard.");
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
        data-state={copyState}
        {...agentAction("copy", copyState === "copied" ? "Code copied" : copyState === "error" ? "Copy failed" : label, { format })}
      >
        {copyState === "copied" ? (
          <Check aria-hidden="true" className="size-3.5 motion-safe:animate-in motion-safe:zoom-in-75" />
        ) : copyState === "error" ? (
          <X aria-hidden="true" className="size-3.5 motion-safe:animate-in motion-safe:zoom-in-75" />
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

function highlightCode(source: string) {
  const tokens = source.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:import|from|export|const|let|function|return|async|await|new|true|false|type)\b)/g);
  return tokens.map((token, index) => index % 2 ? (
    <span key={index} className={/^["']/.test(token) ? "text-teal-700 dark:text-teal-300" : "text-violet-700 dark:text-violet-300"}>{token}</span>
  ) : token);
}

export function CodeBlock({ className, children, heading = "Code", headerAccessory, highlight = false, wrap = false, ...props }: CodeBlockProps & { heading?: string; headerAccessory?: React.ReactNode; highlight?: boolean; wrap?: boolean }) {
  const preRef = useRef<HTMLPreElement>(null);

  return (
    // Out of the article styles, which would put their own dark box behind the code in light mode.
    <div className="not-prose w-full min-w-0 max-w-full overflow-hidden rounded-lg border bg-muted/40 text-foreground">
      <div className="flex min-w-0 items-center justify-between gap-2 border-b px-2.5">
        <span className="min-w-0 break-all font-mono text-xs text-muted-foreground">{heading}</span>
        <div className="flex shrink-0 items-center gap-2">
          {headerAccessory}
          <CopyCodeButton getText={() => preRef.current?.textContent ?? ""} />
        </div>
      </div>
      <ScrollArea type="scroll" horizontal={!wrap} className="w-full min-w-0" viewportClassName={cn("max-h-72 overscroll-contain", wrap && "[&>div]:!block")}>
        <pre ref={preRef} className={cn("m-0 p-3 text-sm", wrap && "whitespace-pre-wrap [overflow-wrap:anywhere]", className)} {...props}>
          <code className="font-mono">{highlight && typeof children === "string" ? highlightCode(children) : children}</code>
        </pre>
      </ScrollArea>
    </div>
  );
}
