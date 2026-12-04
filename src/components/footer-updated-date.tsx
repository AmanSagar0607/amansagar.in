"use client";

import { usePathname } from "next/navigation";

/** Path selection renders on the server too; no effect or browser-only injection. */
export function FooterUpdatedDate({ dates }: { dates: Record<string, string> }) {
  const date = dates[usePathname()];
  if (!date) return null;
  return <p>Last updated · <time dateTime={date}>{new Date(date).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  })}</time></p>;
}
