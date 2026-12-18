"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function TapSounds() {
  const pathname = usePathname();
  const [tapSounds, setTapSounds] = useState(true);
  useEffect(() => {
    const sync = () => { try { setTapSounds(localStorage.getItem("tap-sounds") !== "off"); } catch {} };
    sync();
    window.addEventListener("tap-sounds-change", sync);
    return () => window.removeEventListener("tap-sounds-change", sync);
  }, []);
  const context = useRef<AudioContext | null>(null);
  useEffect(() => () => { void context.current?.close(); }, []);
  useEffect(() => {
    if (!tapSounds || pathname.startsWith("/admin")) return;
    function tap(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-tap-toggle]")) return;
      const ctx = context.current ?? new AudioContext();
      context.current = ctx;
      void ctx.resume().then(() => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(1100, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(340, ctx.currentTime + .035);
        gain.gain.setValueAtTime(.025, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .045);
        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start();
        oscillator.stop(ctx.currentTime + .05);
      }).catch(() => {});
    }
    document.addEventListener("pointerdown", tap);
    return () => document.removeEventListener("pointerdown", tap);
  }, [tapSounds, pathname]);

  return null;
}
