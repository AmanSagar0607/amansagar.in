"use client";

import { CopyCodeButton } from "@/components/ui/code-block";

export function SkillCopyButton({ text, format }: { text: string; format: "install-command" | "skill-markdown" }) {
  const label = format === "install-command" ? "Copy install command" : "Copy SKILL.md";
  return <CopyCodeButton getText={() => text} format={format} label={label} />;
}
