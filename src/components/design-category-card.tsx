"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import styles from "./design-category-card.module.css";

export function DesignCategoryCard({ href, title, description, preview, image, variant, icon, count }: {
  href: string;
  title: string;
  description: string;
  preview: string;
  image?: string;
  variant: "components" | "landing" | "apps" | "motion" | "projects";
  icon: ReactNode;
  count?: number;
}) {
  const [loadedImage, setLoadedImage] = useState<string>();
  const [failedImage, setFailedImage] = useState<string>();

  return (
    <Link href={href} className={`${styles.wallet} group relative isolate flex h-full min-h-56 flex-col justify-end overflow-hidden rounded-2xl border bg-muted/40 hover:border-foreground/35 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-[border-color,box-shadow] motion-safe:duration-200 sm:min-h-60`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-4">
        <div className={`${styles.insert} relative h-28 overflow-hidden rounded-xl border bg-background p-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-2 motion-safe:group-focus-visible:-translate-y-2`}>
              <div className="mb-3 flex items-center gap-2 text-muted-foreground">
                {icon}
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="truncate font-mono text-xs text-foreground">{preview}</div>
              <div className="mt-3 flex h-6 gap-1.5">
                {variant === "components" && <><span className="w-1/4 rounded border bg-muted" /><span className="w-1/4 rounded-full border bg-muted" /><span className="w-1/4 rounded-md border bg-muted" /></>}
                {variant === "apps" && <><span className="w-6 rounded-md border bg-muted" /><span className="w-6 rounded-md border bg-muted/70" /><span className="w-6 rounded-md border bg-muted/40" /></>}
                {variant === "motion" && <><span className="w-4 rounded-full border bg-muted/40" /><span className="ml-2 w-5 rounded-full border bg-muted/70" /><span className="ml-3 w-6 rounded-full border bg-muted" /></>}
                {variant === "landing" && <span className="h-2 w-2/3 rounded-full bg-muted" />}
              </div>
          {image && failedImage !== image && (
            <Image
              src={image}
              alt=""
              fill
              unoptimized
              sizes="(min-width: 640px) 360px, 90vw"
              className={loadedImage === image ? "object-cover object-top" : "object-cover object-top opacity-0"}
              onLoad={() => setLoadedImage(image)}
              onError={() => setFailedImage(image)}
            />
          )}
        </div>
      </div>
      <div aria-hidden="true" className={`${styles.pocketShadow} pointer-events-none absolute inset-x-0 bottom-0 top-15`}>
        <div className={`${styles.pocket} absolute inset-0 rounded-2xl`}>
          <div className="absolute inset-x-4 bottom-2.5 border-b border-dashed border-foreground/15" />
        </div>
      </div>
      <div className="relative flex min-w-0 items-end justify-between gap-4 px-4 pt-24 pb-6 sm:px-5">
        <div className="space-y-1 sm:min-h-28">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:min-h-[2.875rem]">{description}</p>
          {count !== undefined && <p className="text-xs text-muted-foreground">{count} {count === 1 ? "design" : "designs"}</p>}
        </div>
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border bg-background text-muted-foreground transition-colors group-hover:text-foreground">
          {icon}
        </span>
      </div>
    </Link>
  );
}
