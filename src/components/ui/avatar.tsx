"use client";

import * as React from "react";
import { Avatar as GlassAvatar, AvatarImage, AvatarFallback } from "@/components/liqui/avatar";
import { cn } from "@/lib/utils";

const Avatar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    src?: string;
    alt?: string;
    fallback?: React.ReactNode;
    size?: "sm" | "md" | "lg";
  }
>(({ className, src, alt = "", fallback, size = "md", ...props }, ref) => (
  <div ref={ref} className={cn("relative inline-flex", className)} {...props}>
  <GlassAvatar size={{ sm: 32, md: 40, lg: 48 }[size]}
    glass={{ bezel: 3, refraction: 15, frost: 0.4 }}>
    {src && <AvatarImage src={src} alt={alt} />}
    <AvatarFallback>{fallback || "A"}</AvatarFallback>
  </GlassAvatar>
  </div>
));

Avatar.displayName = "Avatar";
export { Avatar };
