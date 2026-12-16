"use client";

import Image from "next/image";
import { useState } from "react";
import { AIOrb } from "@/components/ai-orb";
import { AmanSignature } from "@/components/aman-signature";
import { AnimatedHandwriting } from "@/components/animated-handwriting";
import { LayoutGrid } from "@/components/icons";
import { ViewTransitionLoader } from "@/components/view-transition-loader";
import type { ShowcaseComponentId } from "@/lib/component-showcase";

export function DesignItemPreview({ image, motion }: { image?: string; motion?: ShowcaseComponentId }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div aria-hidden="true" className="pointer-events-none relative grid aspect-video min-w-0 place-items-center overflow-hidden rounded-lg border bg-muted/40">
      {motion === "ai-orb" ? <AIOrb className="max-w-24 sm:max-w-28" /> :
        motion === "signature" ? <div className="w-40"><AmanSignature /></div> :
        motion === "animated-handwriting" ? <AnimatedHandwriting lines={["A peek under", "the hood"]} /> :
        motion === "view-transition-loader" ? <ViewTransitionLoader direction="human-to-machine" inline /> :
        <LayoutGrid className="size-8 text-muted-foreground/60" />}
      {image && !failed && (
        <Image src={image} alt="" fill unoptimized sizes="(min-width: 640px) 360px, 90vw"
          className={loaded ? "object-cover object-top" : "object-cover object-top opacity-0"}
          onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
      )}
    </div>
  );
}
