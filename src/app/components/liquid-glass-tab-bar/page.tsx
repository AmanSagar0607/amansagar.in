"use client";

import { BackLink } from "@/components/back-link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LiquidGlassTabBar } from "@/components/liquid-glass-tab-bar";

export default function GlassTabBarDemo() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <main className="page-shell min-h-[180vh] px-6 py-10">
    <div className="back-row"><BackLink /><h1 className="text-3xl font-semibold">Liquid Glass tab bar</h1></div>
    <p className="mt-3 max-w-lg text-muted-foreground">Scroll down to compact the bar. Select your avatar to change your status.</p>
    {ready && createPortal(<div className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 text-foreground">
      <LiquidGlassTabBar />
    </div>, document.body)}
  </main>;
}
