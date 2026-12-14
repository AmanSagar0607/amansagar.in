"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { LottieHandle } from "lottie-react";
import styles from "./view-transition-loader.module.css";

export type ViewTransitionDirection = "human-to-machine" | "machine-to-human";
export const viewTransitionDuration = 2400;
type AnimationData = Record<string, unknown>;
const animationRequests = new Map<ViewTransitionDirection, Promise<AnimationData>>();

function loadAnimation(direction: ViewTransitionDirection) {
  const cached = animationRequests.get(direction);
  if (cached) return cached;

  const request = fetch(`/lottie/${direction}.json`)
    .then(async (response) => {
      if (!response.ok) throw new Error("Animation unavailable");
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !("layers" in data) || !Array.isArray(data.layers) || !data.layers.length) {
        throw new Error("Invalid animation data");
      }
      return data as AnimationData;
    })
    .catch((error: unknown) => {
      animationRequests.delete(direction);
      throw error;
    });
  animationRequests.set(direction, request);
  return request;
}

export function preloadViewTransition(direction: ViewTransitionDirection) {
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    void loadAnimation(direction).catch(() => {});
  }
}

const pixels = [
  [79, 79], [89, 58], [98, 38], [109, 49], [123, 36], [132, 61],
  [143, 83], [72, 95], [96, 82], [112, 74], [125, 92], [152, 105],
  [92, 109], [109, 103], [137, 111], [119, 119],
] as const;

function TransitionArt() {
  return (
    <svg viewBox="0 0 224 144" className={styles.art} aria-hidden="true">
      <g className={styles.avatar} fill="currentColor">
        <circle cx="112" cy="52" r="17" />
        <path d="M77 112v-7c0-16 16-28 35-28s35 12 35 28v7Z" />
      </g>
      <g className={styles.pixels} fill="currentColor">
        {pixels.map(([x, y], index) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={index % 3 === 0 ? 6 : 4} height={index % 3 === 0 ? 6 : 4} opacity={index % 2 === 0 ? 0.8 : 0.5} />
        ))}
      </g>
      <g className={styles.binary} fill="currentColor" fontSize="12" textAnchor="middle">
        <text x="112" y="56">1 0 1 1 0 1</text>
        <text x="112" y="74" opacity=".6">0 1 0 0 1 0</text>
        <text x="112" y="92">1 1 0 1 0 1</text>
      </g>
      <g className={styles.tokens} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M85 43h-5c-6 0-8 3-8 9v9c0 6-3 10-8 11 5 1 8 5 8 11v9c0 6 2 9 8 9h5m54-58h5c6 0 8 3 8 9v9c0 6 3 10 8 11-5 1-8 5-8 11v9c0 6-2 9-8 9h-5" strokeWidth="2.5" />
        <path d="M94 58h16m6 0h9M94 72h8m6 0h22M94 86h19m6 0h7" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function ViewTransitionLoader({ direction, phase = "active", reducedMotion = false, inline = false, replay = 0 }: {
  direction: ViewTransitionDirection;
  phase?: "active" | "leaving";
  reducedMotion?: boolean;
  inline?: boolean;
  replay?: number;
}) {
  const [animation, setAnimation] = useState<{
    Player: typeof import("lottie-react").LottieLight;
    data: AnimationData;
  }>();
  const [ready, setReady] = useState(false);
  const player = useRef<LottieHandle>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    if (inline || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    startedAt.current = performance.now();
    void Promise.all([loadAnimation(direction), import("lottie-react")])
      .then(([data, { LottieLight }]) => {
        if (!cancelled && performance.now() - startedAt.current < 600) {
          setAnimation({ Player: LottieLight, data: structuredClone(data) });
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [direction, inline, reducedMotion]);

  if (!inline && typeof document === "undefined") return null;

  const content = (
    <div
      className={styles.overlay}
      data-direction={direction}
      data-phase={phase}
      data-reduced-motion={reducedMotion}
      data-inline={inline}
      data-view-transition-loader=""
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className={styles.card}>
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.layer} hidden={!inline && ready && !reducedMotion}>
            <TransitionArt key={`${direction}-${replay}`} />
          </div>
          {animation && !inline && !reducedMotion && (
            <div className={styles.layer} style={{ visibility: ready ? "visible" : "hidden" }} data-lottie-player="">
              <animation.Player
                src={animation.data}
                loop={false}
                lottieRef={player}
                className={styles.art}
                subscriptions={{
                  ready() {
                    const elapsed = performance.now() - startedAt.current;
                    if (elapsed >= 680 || !player.current) return;
                    const duration = (Number(animation.data.op) - Number(animation.data.ip)) / Number(animation.data.fr);
                    const speed = duration / (viewTransitionDuration / 1000);
                    if (Number.isFinite(speed) && speed > 0) {
                      player.current.setSpeed(speed);
                      player.current.seek({ seconds: elapsed / 1000 * speed });
                    }
                    player.current.play();
                    setReady(true);
                  },
                  error() { setReady(false); },
                }}
              />
            </div>
          )}
        </div>
        <p className={styles.label}>{direction === "human-to-machine" ? "Human → Machine" : "Machine → Human"}</p>
      </div>
    </div>
  );
  return inline ? content : createPortal(content, document.body);
}
