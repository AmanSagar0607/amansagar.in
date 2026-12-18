"use client";

import { useId } from "react";

/** Decorative cloud layers using the footer's monochrome, dithered texture. */
export function CloudBannerBackground() {
  const id = useId();
  return <div aria-hidden="true" className="cloud-banner-background">
    <svg className="cloud-banner-texture" width="100%" height="100%">
      <defs>
        <filter id={id + "-clouds"} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".009 .025" numOctaves="3" seed="23" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.2" />
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <pattern id={id + "-dots"} width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill="currentColor" />
        </pattern>
        <mask id={id + "-mask"}>
          <rect width="100%" height="100%" filter={"url(#" + id + "-clouds)"} fill="white" />
        </mask>
      </defs>
      <g mask={"url(#" + id + "-mask)"}>
        <rect width="100%" height="100%" fill="currentColor" opacity=".14" />
        <rect width="100%" height="100%" fill={"url(#" + id + "-dots)"} opacity=".6" />
      </g>
    </svg>
    <div className="cloud-banner-bank cloud-banner-bank-back" />
    <div className="cloud-banner-bank cloud-banner-bank-front" />
  </div>;
}
