"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Snowfall } from "@/components/ui/snowfall";
import { isWinterActive, winterDecorations, type WinterTheme as Theme } from "@/lib/winter-theme";
import { FairyLights } from "./decorations";

/** Add ?season=winter to a public page to preview the theme at any time. */
export function WinterTheme({ theme }: { theme: Theme }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  // The date is checked in the browser because pages can be cached for longer than a season.
  const [active, setActive] = useState(false);
  useEffect(() => {
    const preview = new URLSearchParams(location.search).get("season") === "winter";
    setActive(!isAdmin && (preview || isWinterActive(theme.schedule)));
  }, [isAdmin, pathname, theme.schedule]);

  const decorations = active ? winterDecorations(theme) : "";
  useEffect(() => {
    // Set on <html> so it also reaches elements portaled into the body.
    if (!decorations) return;
    document.documentElement.dataset.winter = decorations;
    return () => { delete document.documentElement.dataset.winter; };
  }, [decorations]);

  if (!active) return null;
  return (
    <>
      {theme.snow && <Snowfall speed={theme.speed} amount={theme.amount} size={theme.size} wind={theme.wind} />}
      <FairyLights />
    </>
  );
}
