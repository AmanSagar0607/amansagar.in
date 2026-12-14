"use client";

import { CopyCodeButton } from "@/components/ui/code-block";

export function SkillCopyButton({ text }: { text: string }) {
  return <CopyCodeButton getText={() => text} />;
}
