"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import Image from "next/image";
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { useTheme } from "next-themes";

export default function PreviewLink(props: ComponentProps<typeof Link>) {
  const [failed, setFailed] = useState("");
  const { resolvedTheme } = useTheme();
  const href = typeof props.href === "string" ? props.href : "";
  if (!/^(https?:\/\/|\/(?!\/))/.test(href) || props.download) return <Link {...props} />;

  const url = new URL(href, "https://www.amansagar.in");
  const params = new URLSearchParams({
    url: url.href, screenshot: "true", meta: "false", embed: "screenshot.url",
    colorScheme: resolvedTheme === "dark" ? "dark" : "light",
    "viewport.width": "960", "viewport.height": "540",
  });
  const src = "https://api.microlink.io/?" + params;

  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger delay={450} closeDelay={100} render={<Link {...props} />} />
      <PreviewCard.Portal>
        <PreviewCard.Positioner sideOffset={10} className="z-[90] max-w-[calc(100vw-2rem)]">
          <PreviewCard.Popup
            render={<a href={href} target={props.target} rel={props.rel} />}
            className="block w-64 max-w-full overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl outline-none"
          >
            {failed !== src && (
              <Image unoptimized src={src} width={320} height={180} alt={`Preview of ${url.hostname}`}
                onError={() => setFailed(src)} className="aspect-video w-full object-cover" />
            )}
            <span className="block truncate px-3 py-2 text-xs">{url.hostname} ↗</span>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}
