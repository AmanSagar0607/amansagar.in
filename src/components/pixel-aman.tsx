"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./pixel-aman.module.css";

type Point = { left: number; top: number };
const positionKey = "portfolio:pixel-position";

function bounded(left: number, top: number) {
  return {
    left: Math.max(0, Math.min(document.documentElement.clientWidth - 48, left)),
    top: Math.max(0, Math.min(window.innerHeight - 48, top)),
  };
}

const actions = ["Wave", "Type on a laptop", "Charge energy", "Power up"];

export function PixelAman({ listening = false, coding = false, hat }: { listening?: boolean; coding?: boolean; hat?: ReactNode }) {
  const lastPosition = useRef<Point | undefined>(undefined);
  const [position, setPosition] = useState<Point>();
  const drag = useRef<{ id: number; x: number; y: number; origin: Point } | null>(null);
  const moved = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(positionKey) ?? "null");
      if (Number.isFinite(saved?.left) && Number.isFinite(saved?.top)) lastPosition.current = saved;
    } catch { /* Storage can be disabled. */ }
    function resize() {
      if (lastPosition.current) setPosition(bounded(lastPosition.current.left, lastPosition.current.top));
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  function place(point?: Point) {
    lastPosition.current = point;
    setPosition(point);
  }
  function savePosition() {
    try {
      if (lastPosition.current) sessionStorage.setItem(positionKey, JSON.stringify(lastPosition.current));
      else sessionStorage.removeItem(positionKey);
    } catch { /* Keep dragging available without storage. */ }
  }
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!step || (!coding && !listening)) return;
    const timer = setTimeout(() => setStep(0), 5000);
    return () => clearTimeout(timer);
  }, [step, coding, listening]);
  const headphones = listening && !step;
  const typing = step === 2 || (!step && coding && !listening);
  const next = actions[step % actions.length];
  const powered = step === 4;
  const label = "Pixel Aman" + (headphones ? " listening" : typing ? " coding" : "") + " · " + next;

  const avatar = (
    <button
      type="button"
      aria-label={label}
      title={label + " · Drag to move · Home to reset"}
      style={position && { position: "fixed", ...position, zIndex: 75 }}
      onKeyDown={(event) => {
        const { left, top } = event.currentTarget.getBoundingClientRect();
        const offset = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
        if (!offset && event.key !== "Home") return;
        event.preventDefault();
        place(offset ? bounded(left + offset[0], top + offset[1]) : undefined);
        savePosition();
        requestAnimationFrame(() => document.querySelector<HTMLButtonElement>("[data-pixel-aman]")?.focus({ preventScroll: true }));
      }}
      data-pixel-aman=""
      onClick={(event) => { if (!event.detail || !moved.current) setStep((value) => value % actions.length + 1); }}
      className="grid size-12 shrink-0 pointer-events-auto touch-none cursor-grab active:cursor-grabbing place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <svg key={step} className={powered ? styles.power : undefined} aria-hidden="true"
        width="48" height="48" viewBox="0 0 48 48" overflow="visible" shapeRendering="crispEdges" fill="#15141b">
        <path fill="currentColor" opacity=".15" d="M11 45h26v2H11z" />
        {powered && (
          <g className={styles.aura}>
            <path fill="#8862ff" d="M8 42v-5H5V24H2V13l6 6V6l6 5V2l8 6 5-8v9l10-7v14l7-7v17h-2v11h-4v5z" />
            <path fill="#ffe18a" d="M10 40V28H7v-7l7 6h20l6-8v13h-3v8zM3 5h2v5H3zm39 32h3v4h-3z" />
          </g>
        )}
        <g className={styles.hero}>
          <path d="M16 35h16v6h3v4H25v-6h-2v6H13v-4h3z" />
          <path fill="#535169" d="M17 37h5v4h-5zm9 0h5v4h-5z" />
          <path fill="#faf3ed" d="M14 42h7v2h-7zm13 0h7v2h-7z" />
          <path d="M16 26h16v2h3v7h-3v3H16v-3h-3v-7h3z" />
          <path fill={powered ? "#704bd4" : "#302f37"} d="M17 29h14v7H17zM14 30h2v3h-2zm18 0h2v3h-2z" />
          <path fill="#eeeaf9" d="M26 31h3v1h-3z" />
          {((step === 0 && !typing) || powered) && <Hand x={10} y={32} />}
          {!typing && step !== 3 && <Hand x={32} y={32} />}
          <g className={headphones ? styles.listening : undefined}>
            <Portrait powered={powered} />
            {!headphones && hat}
            {headphones && (
              <g>
                <path fill="#5948ac" d="M8 19V8h2V5h4V3h5V1h12v2h4v2h4v4h2v10h-2V9h-2V6h-4V5H15v2h-3v3h-2v9z" />
                <path d="M6 14h7v9H6zm30 0h7v9h-7z" />
                <path fill="#b9a5ff" d="M7 15h4v7H7zm31 0h4v7h-4z" />
              </g>
            )}
          </g>
          {step === 1 && (
            <g className={styles.wave}>
              <path d="M7 24h5v5h3v5H9v-2H7z" />
              <path fill="#de986d" d="M8 25h3v5h3v3h-3v-2H8z" />
              <Hand x={4} y={21} />
              <path d="M5 20v-2h2v2zm3 0v-3h2v3z" />
            </g>
          )}
          {typing && <Laptop />}
          {step === 3 && (
            <>
              <Hand x={13} y={31} />
              <Hand x={29} y={31} />
              <g className={styles.orb}>
                <path fill="#663ce8" d="M21 27h6v2h2v7h-2v2h-6v-2h-2v-7h2z" />
                <path fill="#72eaff" d="M22 28h4v2h2v5h-2v2h-4v-2h-2v-5h2z" />
                <path fill="white" d="M22 30h4v5h-4zM18 27h2v2h-2zm10 10h2v2h-2z" />
              </g>
            </>
          )}
        </g>
      </svg>
    </button>
  );

  // Keep pointer capture on the stable wrapper when the button moves to the body.
  return (
    <span className="pointer-events-none inline-flex size-12 shrink-0 touch-none select-none"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        const button = (event.target as Element).closest("button");
        if (!button) return;
        moved.current = false;
        const { left, top } = button.getBoundingClientRect();
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: { left, top } };
        button.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (!moved.current && Math.hypot(dx, dy) < 5) return;
        if (!moved.current) event.currentTarget.setPointerCapture(event.pointerId);
        moved.current = true;
        place(bounded(start.origin.left + dx, start.origin.top + dy));
      }}
      onPointerUp={() => { if (moved.current) savePosition(); drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
    >
      {position ? createPortal(avatar, document.body) : avatar}
    </span>
  );
}

export function Portrait({ powered }: { powered: boolean }) {
  return (
    <g>
      <path d="M9 8h2V6h3V4h5V3h12v1h4v2h2v3h2v11h-3v3h-3v2h-3v2h-4v1h-5v-1h-4v-2h-2v-2h-2v-3h-2v-7H9z" />
      <path fill={powered ? "#ffa22e" : "#34323c"} d="M10 9h2V7h3V5h6V4h9v1h4v2h2v3h2v5h-2v-3h-4v-2h-5v2h-4v-2h-4V9h-5v3h-3z" />
      <path fill={powered ? "#fff7aa" : "#625f68"} d="M13 8V7h3V6h7v1h4v1h-6V7h-4v1zm13-3h5v1h2v1h-4V6h-3zm5 4h4v2h-2v-1h-2z" />
      <path fill="#b56f50" d="M14 12h2v-2h5v1h2v2h4v-2h5v2h2v4h3v4h-4v2h-2v-2H17v2h-2v-2h-3v-4h2z" />
      <path fill="#e6a579" d="M15 13h2v-2h4v1h1v2h5v-2h4v1h2v8h-3v-1H18v1h-3zM20 22h8v1h-2v1h-4v-1h-2z" />
      <path d="M16 14h5v1h1v1h-3v-1h-3zm10 1h2v-1h4v1h-3v1h-3zM18 22v-1h2v-1h8v1h2v1h-3v-1h-6v1z" />
      <path fill={powered ? "#fff476" : "#221923"} d="M18 16h3v3h-3zm9 0h3v3h-3z" />
      <path fill="#fff" d="M18 16h1v1h-1zm9 0h1v1h-1zm8 3h2v2h-2z" />
      <path fill="#ffcc9e" d="M23 17h1v2h1v1h-2z" />
    </g>
  );
}

function Hand({ x, y }: { x: number; y: number }) {
  return (
    <svg x={x} y={y} width="6" height="6">
      <path d="M0 0h6v6H0z" />
      <path fill="#eca979" d="M1 1h4v4H1z" />
    </svg>
  );
}

function Laptop() {
  return (
    <g>
      <g className={styles.left}><Hand x={12} y={31} /></g>
      <g className={styles.right}><Hand x={19} y={31} /></g>
      <path d="M9 36h15v-7h15v10H9z" />
      <path fill="#918ea8" d="M25 30h13v7H25zm-15 7h15v1H10z" />
      <path fill="white" d="M31 32h1v1h1v1h-1v1h-1v-1h-1v-1h1z" />
    </g>
  );
}
