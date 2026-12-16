"use client";

import Image from "next/image";
import { useState } from "react";

export function WritingCover({ slug, image }: { slug: string; image?: string }) {
  const [failed, setFailed] = useState(false);
  const accent = "var(--writing-accent)";
  return (
    <div aria-hidden="true" className="relative grid aspect-[16/9] place-items-center overflow-hidden rounded-xl bg-background text-foreground [--writing-accent:#f6c85b] dark:[--writing-accent:#946620]">
      {image && !failed ? (
        <Image src={image} alt="" fill unoptimized className="object-cover" onError={() => setFailed(true)} />
      ) : (
        <svg viewBox="0 0 240 144" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-full w-full motion-safe:transition-transform motion-safe:group-hover:scale-105">
          {slug.includes("git") ? (
            <g>
              <path d="M42 92H198M70 92C102 92 82 48 117 48H145Q171 48 171 92" />
              {[48, 114, 192].map(x => <circle key={x} cx={x} cy="92" r="9" fill="var(--background)" />)}
              <circle cx="120" cy="48" r="12" fill={accent} />
              <path d="M120 24v-7m-17 13-6-6m40 6 6-6" />
            </g>
          ) : /memory|s3|storage/.test(slug) ? (
            <g>
              {[0, 1, 2].map(i => (
                <g key={i} transform={`translate(0 ${-23 * i})`}>
                  <path d="M69 88v12c0 22 102 22 102 0V88" fill={i === 1 ? accent : "var(--background)"} />
                  <ellipse cx="120" cy="88" rx="51" ry="15" fill="var(--background)" />
                  <circle cx="89" cy="106" r="2" fill="currentColor" />
                </g>
              ))}
              {slug.includes("memory") ? <path d="M155 42q21-5 26-26 5 21 25 26-20 5-25 26-5-21-26-26Z" fill={accent} /> :
                <path d="M96 43h48m-9-8 9 8-9 8" />}
            </g>
          ) : (
            <g>
              <rect x="56" y="28" width="128" height="88" rx="11" />
              <path d="M56 49h128M69 39h1m8 0h1m8 0h1M100 67 83 82l17 15m40-30 17 15-17 15" />
              <path d="M127 66 113 98" stroke={accent} strokeWidth="8" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
