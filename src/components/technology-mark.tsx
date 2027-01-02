import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import baseui from "thesvg/base-ui";
import bun from "thesvg/bun";
import claude from "thesvg/claude";
import cursor from "thesvg/cursor";
import docker from "thesvg/docker";
import expo from "thesvg/expo";
import fastapi from "thesvg/fastapi";
import figma from "thesvg/figma";
import git from "thesvg/git";
import github from "thesvg/github";
import githubactions from "thesvg/github-actions";
import gemini from "thesvg/google-gemini";
import javascript from "thesvg/javascript";
import mobxstatetree from "thesvg/mobx-state-tree";
import mongodb from "thesvg/mongodb";
import nextjs from "thesvg/nextjs";
import nodejs from "thesvg/nodejs";
import nginx from "thesvg/nginx";
import openai from "thesvg/openai";
import paper from "thesvg/paper";
import photoshop from "thesvg/photoshop";
import playwright from "thesvg/playwright";
import postgresql from "thesvg/postgresql";
import posthog from "thesvg/posthog";
import python from "thesvg/python";
import radixui from "thesvg/radix-ui";
import react from "thesvg/react";
import redis from "thesvg/redis";
import shadcnui from "thesvg/shadcn-ui";
import supabase from "thesvg/supabase";
import tanstack from "thesvg/tanstack";
import tailwindcss from "thesvg/tailwindcss";
import typescript from "thesvg/typescript";
import vercel from "thesvg/vercel";
import vscode from "thesvg/visual-studio-code";
import motion from "thesvg/motion";

const marks = new Map(Object.entries({
  baseui, bun, claude, cursor, docker, expo, fastapi, figma, git, github, githubactions, gemini, javascript, mobxstatetree, mongodb, nextjs, nodejs, nginx, openai, paper, photoshop, playwright, postgresql, posthog, python, radixui, react, redis, shadcnui, supabase, tanstack, tailwindcss, typescript, vercel, vscode, motion,
  chatgpt: openai,
  googlegemini: gemini,
  next: nextjs,
  node: nodejs,
  tailwind: tailwindcss,
  framer: motion,
  framermotion: motion,
  mongo: mongodb,
  postgres: postgresql,
  visualstudiocode: vscode,
  githubci: githubactions,
  githubworkflows: githubactions,
}));

export function TechnologyMark({
  name,
  className,
  fallback = null,
}: {
  name: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  // My own product, so its logo is not in the icon set.
  if (key === "zappa") return <span aria-hidden="true" className={cn("inline-block size-4 shrink-0 rounded-[4px] bg-[url(/project-icons/zappa.png)] bg-cover bg-center", className)} />;
  const mark = marks.get(key);
  if (!mark) return fallback;

  // Motion only comes in yellow, which vanishes once it is turned grey, so its shape is used instead.
  const mono = mark.variants.mono ?? (mark === motion ? mark.svg : undefined);
  const url = 'url("data:image/svg+xml,' + encodeURIComponent(mono ?? mark.svg) + '")';

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-4 shrink-0",
        mono
          ? "bg-current mask-contain mask-center mask-no-repeat"
          : "bg-contain bg-center bg-no-repeat grayscale dark:invert",
        className,
      )}
      style={mono ? { maskImage: url } : { backgroundImage: url }}
    />
  );
}
