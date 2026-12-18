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
  const players = useRef<HTMLAudioElement[]>([]);
  useEffect(() => () => { players.current.forEach(player => player.pause()); }, []);
  useEffect(() => {
    if (!tapSounds || pathname.startsWith("/admin")) return;
    function tap(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-tap-toggle]")) return;
      let player = players.current.find(item => item.paused || item.ended);
      if (!player) {
        if (players.current.length >= 4) {
          player = players.current[0];
          player.pause();
        } else {
          player = new Audio("/audio/tap-click.wav");
          player.volume = .35;
          players.current.push(player);
        }
      }
      player.currentTime = 0;
      void player.play().catch(() => {});
    }
    document.addEventListener("pointerdown", tap);
    return () => document.removeEventListener("pointerdown", tap);
  }, [tapSounds, pathname]);

  return null;
}
