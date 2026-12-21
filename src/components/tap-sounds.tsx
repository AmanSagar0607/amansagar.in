"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/** Sound is opt-in and reserved for explicitly marked interface actions. */
export function TapSounds() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const sync = () => { try { setEnabled(localStorage.getItem("tap-sounds") === "on"); } catch { setEnabled(false); } };
    sync();
    window.addEventListener("tap-sounds-change", sync);
    return () => window.removeEventListener("tap-sounds-change", sync);
  }, []);
  useEffect(() => {
    if (!enabled || pathname.startsWith("/admin")) return;
    let lastPlayed = -Infinity;
    let down: { x: number; y: number } | undefined;
    let dragged = false;
    function start(event: PointerEvent) { down = { x: event.clientX, y: event.clientY }; dragged = false; }
    function move(event: PointerEvent) {
      if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) dragged = true;
    }
    function tap(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || (event.detail > 0 && dragged) || document.visibilityState === "hidden") return;
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest('[data-ui-sound="activate"]');
      if (!control || control.matches(':disabled, [aria-disabled="true"]') || event.target.closest('[data-tap-toggle], [data-ui-sound="off"]')) return;
      if (Array.from(document.querySelectorAll<HTMLMediaElement>("audio, video")).some(media => !media.paused && !media.muted)) return;
      const now = performance.now();
      if (now - lastPlayed < 350) return;
      lastPlayed = now;
      const audio = player.current ??= new Audio("/audio/tap-click.wav");
      audio.volume = 0.12;
      audio.currentTime = 0;
      void audio.play().catch(() => {});
    }
    document.addEventListener("pointerdown", start, true);
    document.addEventListener("pointermove", move, true);
    document.addEventListener("click", tap);
    return () => {
      document.removeEventListener("pointerdown", start, true);
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("click", tap);
      player.current?.pause();
    };
  }, [enabled, pathname]);
  return null;
}
