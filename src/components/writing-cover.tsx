"use client";

import Image from "next/image";
import { useId, useState } from "react";

const subjects = {
  "why-ai-agents-need-persistent-memory": "Memory",
  "essential-git-commands": "Git",
  "aws-s3-bucket-basics": "Storage",
  "future-of-coding": "Tomorrow",
  "building-ai-agents-guide": "Agents",
};

function Drawing({ subject }: { subject: string }) {
  switch (subject) {
    case "Memory":
      return <>
        {[0, 1, 2].map(i => <g key={i} transform={"translate(" + (i * -13) + " " + (i * 15) + ")"}>
          <path d="M72 33V17h55l12 16h49v75H72Z" fill={i === 1 ? "currentColor" : "white"} />
          <path d="M84 48h80M84 59h63M84 70h73" />
        </g>)}
        <path d="M38 87h155l-18 62H21Z" fill="currentColor" />
        <path d="M84 103h48l-5 20H79Z" fill="white" />
        <path d="M89 113h30" />
      </>;
    case "Git":
      return <>
        <path d="M21 119h181M55 119C55 21 155 119 155 36" strokeWidth="7" />
        {[[24,119],[55,119],[107,119],[196,119],[88,74],[155,36]].map(([x,y],i) =>
          <circle key={x} cx={x} cy={y} r="12" fill={i > 3 ? "currentColor" : "white"} />)}
        <path d="M123 37h-13m21-18-8-9m56 42 12 6" />
      </>;
    case "Storage":
      return <>
        <path d="M65 84C5 83 23 36 56 43Q85-7 122 34Q163 15 174 53Q206 77 158 84Z" fill="white" />
        <path d="M50 73l14 71q45 20 90 0l16-71" fill="currentColor" />
        <ellipse cx="110" cy="73" rx="60" ry="13" fill="white" />
        <path d="M110 38v34m-13-13 13 13 13-13M55 90q65 83 112 0" fill="none" />
      </>;
    case "Agents":
      return <>
        <path d="M110 51V25M42 85H25v27h17m136-27h17v27h-17" fill="currentColor" />
        <circle cx="110" cy="21" r="10" fill="currentColor" />
        <rect x="38" y="48" width="144" height="96" rx="30" fill="white" />
        <rect x="54" y="66" width="112" height="47" rx="20" fill="#171614" />
        <path d="M81 84v12m58-12v12M95 128h30" stroke="currentColor" strokeWidth="8" />
      </>;
    default:
      return <>
        <rect x="29" y="30" width="162" height="108" rx="10" fill="white" />
        <path d="M30 53h160M42 42h1m10 0h1m10 0h1M83 75 61 93l22 17m54-35 22 18-22 17" />
        <path d="M123 70l-25 48" stroke="currentColor" strokeWidth="10" />
        <path d="M174 5q3 27 30 30-27 3-30 30-3-27-30-30 27-3 30-30Z" fill="currentColor" />
      </>;
  }
}

type Props = { title: string; slug: string; image?: string; hero?: boolean };

export function WritingCover({ title, slug, image, hero = false }: Props) {
  const [failed, setFailed] = useState("");
  const grid = useId();
  const subject = Object.hasOwn(subjects, slug) ? subjects[slug as keyof typeof subjects] : undefined;
  const word = subject ?? title.split(/\s+/).find(part => part.length >= 4 && part.length <= 10) ?? "Notes";
  const custom = image && image !== "/images/blog/build-ai-agent.webp" && image !== failed;
  return (
    <div aria-hidden="true" className="relative aspect-video overflow-hidden rounded-2xl bg-[#faf8f3]">
      {custom ? (
        <Image src={image} alt="" fill priority={hero} unoptimized className="object-contain" onError={() => setFailed(image)} />
      ) : (
        <svg viewBox="0 0 600 337.5" className="size-full motion-safe:transition-transform motion-safe:group-hover:scale-105">
          <defs>
            <pattern id={grid} width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" fill="none" stroke="#25201d" opacity=".09" />
            </pattern>
          </defs>
          {hero && <>
            <rect width="600" height="338" fill={"url(#" + grid + ")"} />
            <text x="300" y="84" fontFamily="Georgia, serif" fontSize="76" textAnchor="middle" fill="#be3222">{word}</text>
            <path d="M102 193h68m260 0h68" stroke="#827d74" strokeDasharray="3 5" />
            <circle cx="102" cy="193" r="4" /><circle cx="498" cy="193" r="4" />
          </>}
          <g transform={hero ? "translate(152 96) scale(1.34)" : "translate(87 13) scale(1.94)"}
            fill="none" stroke="#171614" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
            color={hero ? "#eb7056" : "#ffda75"}>
            <Drawing subject={word} />
          </g>
        </svg>
      )}
    </div>
  );
}
