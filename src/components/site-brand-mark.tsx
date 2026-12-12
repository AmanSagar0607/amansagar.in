import Image from "next/image";
import { cn } from "@/lib/utils";

export function SiteBrandMark({ className, theme = "auto", size = 48 }: {
  className?: string;
  theme?: "auto" | "light" | "dark";
  size?: 48 | 192;
}) {
  const imageClass = "absolute inset-0 size-full";
  const asset = (variant: "light" | "dark") =>
    size === 192 ? `/brand-${variant}-192.webp` : `/brand-${variant}.png`;

  return (
    <span aria-hidden="true" className={cn("relative block size-8 shrink-0", className)}>
      {theme !== "dark" && (
        <Image src={asset("light")} alt="" width={size} height={size} unoptimized loading={size === 48 ? "eager" : "lazy"} className={cn(imageClass, theme === "auto" && "dark:invisible")} />
      )}
      {theme !== "light" && (
        <Image src={asset("dark")} alt="" width={size} height={size} unoptimized loading={size === 48 ? "eager" : "lazy"} className={cn(imageClass, theme === "auto" && "invisible dark:visible")} />
      )}
    </span>
  );
}
