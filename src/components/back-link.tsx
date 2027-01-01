"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Sections that list their own detail pages; anything else goes back to the home page. */
const listings = ["/projects", "/writing", "/components", "/designs", "/apps", "/journey", "/skills"];

export function BackLink() {
  const pathname = usePathname() ?? "/";
  const parent = listings.find((path) => pathname.startsWith(`${path}/`)) ?? "/";
  return (
    <Link href={parent} className="back-link" aria-label={parent === "/" ? "Back to home" : `Back to ${parent.slice(1)}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
    </Link>
  );
}
