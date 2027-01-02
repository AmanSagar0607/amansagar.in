"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { AdminStory } from "@/lib/stories";

type Reply = { id: string; storyId: string; name: string; text: string; at: string; shown: boolean };
const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

async function call(method: "GET" | "PATCH" | "DELETE", body?: object): Promise<Reply[]> {
  const response = await fetch("/api/admin/story-replies", { method, cache: "no-store", ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  const data = (await response.json().catch(() => ({}))) as { replies?: Reply[]; error?: string };
  if (!response.ok || !data.replies) throw new Error(data.error || "Could not load replies.");
  return data.replies;
}

/** Replies arrive here first. Visitors see one only after it is shown. */
export function StoryReplies({ stories }: { stories: AdminStory[] }) {
  const [replies, setReplies] = useState<Reply[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    call("GET").then((list) => { if (active) setReplies(list); }, (cause) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, []);
  async function change(method: "PATCH" | "DELETE", body: object) {
    setBusy(true);
    setError("");
    try { setReplies(await call(method, body)); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save."); }
    setBusy(false);
  }
  return (
    <section className="space-y-3 border-t pt-4">
      <h3 className="font-medium">Comments{replies?.length ? ` (${replies.length})` : ""}</h3>
      <p className="text-muted-foreground text-sm">New comments are private. Visitors see one on the story only after you press Show.</p>
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      {replies?.length === 0 && <p className="text-muted-foreground text-sm">No comments yet.</p>}
      <ul className="space-y-2">
        {replies?.map((reply) => <li key={reply.id} className="rounded-lg border p-3 text-sm">
          <p className="text-muted-foreground text-xs">{reply.name || "Visitor"} · {stories.find(({ id }) => id === reply.storyId)?.title ?? "Removed story"} · {when.format(new Date(reply.at))}</p>
          <p className="my-2 [overflow-wrap:anywhere]">{reply.text}</p>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={reply.shown ? "default" : "outline"} aria-pressed={reply.shown} disabled={busy} onClick={() => void change("PATCH", { id: reply.id, shown: !reply.shown })}>{reply.shown ? "Shown on site" : "Show"}</Button>
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => void change("DELETE", { id: reply.id })}>Delete</Button>
          </div>
        </li>)}
      </ul>
    </section>
  );
}
