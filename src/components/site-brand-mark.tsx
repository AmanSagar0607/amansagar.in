import Image from "next/image";
import { cn } from "@/lib/utils";

export function SiteBrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative block size-8 shrink-0", className)}>
      <Image src="/brand-light.png" alt="" width={48} height={48} unoptimized loading="eager" className="absolute inset-0 size-full dark:invisible" />
      <Image src="/brand-dark.png" alt="" width={48} height={48} unoptimized loading="eager" className="invisible absolute inset-0 size-full dark:visible" />
    </span>
  );
}
