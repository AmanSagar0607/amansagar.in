"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Snowfall } from "@/components/ui/snowfall";
import { isSnowSeason, isWinterActive, snowPreference, winterDecorations, type WinterTheme as Theme } from "@/lib/winter-theme";
import { FairyLights } from "./decorations";

/** Add ?season=winter to a public page to preview the theme at any time. */
export function WinterTheme({ theme }: { theme: Theme }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  // The date is checked in the browser because pages can be cached for longer than a season.
  const [active, setActive] = useState(false);
  // Visitors can turn the snow on or off from the studio theme picker.
  const [choice, setChoice] = useState<string | null>(null);
  useEffect(() => {
    const read = () => { try { setChoice(localStorage.getItem(snowPreference)); } catch { /* Storage can be disabled. */ } };
    read();
    window.addEventListener(snowPreference, read);
    return () => window.removeEventListener(snowPreference, read);
  }, []);
  useEffect(() => {
    const preview = new URLSearchParams(location.search).get("season") === "winter";
    setActive(!isAdmin && (preview || choice === "on" || (choice !== "off" && isWinterActive(theme.schedule))));
  }, [isAdmin, pathname, theme.schedule, choice]);
  const preview = typeof location !== "undefined" && new URLSearchParams(location.search).get("season") === "winter";
  const snowing = active && ((theme.snow && (preview || isSnowSeason(theme.schedule))) || choice === "on");
  useEffect(() => {
    document.documentElement.toggleAttribute("data-snowing", snowing);
    window.dispatchEvent(new Event("snowing-change"));
  }, [snowing]);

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
      {snowing && <Snowfall speed={theme.speed} amount={theme.amount} size={theme.size} wind={theme.wind} />}
      <FairyLights />
    </>
  );
}
