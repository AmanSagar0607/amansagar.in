"use client";

import { Cursor, CursorContainer, CursorProvider } from "@animate-ui/react/primitives/cursor";

export function SiteCursor() {
  return (
    <CursorProvider global>
      <CursorContainer aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
        <Cursor>
          <svg className="size-6 text-foreground drop-shadow-sm" viewBox="0 0 40 40" aria-hidden="true">
            <path fill="currentColor" stroke="var(--background)" strokeWidth="2" strokeLinejoin="round"
              d="M3 3L9 35L16 25L29 23Z" />
          </svg>
        </Cursor>
      </CursorContainer>
    </CursorProvider>
  );
}
