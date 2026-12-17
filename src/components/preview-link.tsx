"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { useTheme } from "next-themes";
import { PreviewLinkCard, PreviewLinkCardTrigger, PreviewLinkCardPortal, PreviewLinkCardPositioner, PreviewLinkCardPopup, PreviewLinkCardImage } from "@animate-ui/react/primitives/base-ui/preview-link-card";

export default function PreviewLink(props: ComponentProps<typeof Link>) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { resolvedTheme } = useTheme();
  const href = typeof props.href === "string" ? props.href : "";
  if (!href || !/^(https?:\/\/|\/(?!\/))/.test(href) || props.download) return <Link {...props} />;
  const absolute = href.startsWith("/") ? `https://www.amansagar.in${href}` : href;
  if (!ready) return <Link {...props} onPointerEnter={(event) => { props.onPointerEnter?.(event); if (event.pointerType !== "touch") setReady(true); }} onFocus={(event) => { props.onFocus?.(event); setReady(true); }} />;

  return (
    <PreviewLinkCard href={absolute} defaultOpen colorScheme={resolvedTheme === "dark" ? "dark" : "light"}>
      <PreviewLinkCardTrigger render={<Link {...props} />} />
      <PreviewLinkCardPortal>
        <PreviewLinkCardPositioner sideOffset={10} className="z-[90] max-w-[calc(100vw-2rem)]">
          <PreviewLinkCardPopup target={props.target} rel={props.rel} className="block w-64 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl outline-none">
            {!failed && <PreviewLinkCardImage alt={`Preview of ${absolute}`} onError={() => setFailed(true)} className="aspect-video w-full object-cover" />}
            <span className="block truncate px-3 py-2 text-xs">{new URL(absolute).hostname} ↗</span>
          </PreviewLinkCardPopup>
        </PreviewLinkCardPositioner>
      </PreviewLinkCardPortal>
    </PreviewLinkCard>
  );
}
