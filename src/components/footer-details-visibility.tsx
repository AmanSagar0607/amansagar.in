"use client";

import { usePathname } from "next/navigation";
import { showFooterDetails, type FooterVisibility } from "@/lib/footer-visibility";

export function FooterDetailsVisibility({ settings, children }: {
  settings?: FooterVisibility;
  children: React.ReactNode;
}) {
  return showFooterDetails(usePathname(), settings) ? children : null;
}
