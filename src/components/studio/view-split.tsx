"use client";

import type { ReactNode } from "react";
import { useAgentView } from "@/components/agent-readable";

/** Shows the designed page to people and one plain document in the machine view. */
export function ViewSplit({ plain, children }: { plain: ReactNode; children: ReactNode }) {
  return useAgentView()?.view === "machine" ? plain : children;
}

export function BackToPage() {
  const context = useAgentView();
  return <button type="button" className="studio-plain-back" onClick={(event) => context?.setView("human", event.currentTarget)}><span aria-hidden="true">↩</span> Back</button>;
}
