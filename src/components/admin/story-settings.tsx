"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowDown, ArrowUp, Trash2 } from "@/components/icons";
import { directMediaUpload } from "@/lib/admin/direct-upload";
import { maxStories, storyExpiry, storyLifetimes, type AdminStory } from "@/lib/stories";

const field = "border-input bg-background mt-1 w-full rounded-md border px-3 py-2 text-sm";
const pictures = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const isVideo = (url: string) => url.includes("/video/upload/");
const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const lifeLabel = (expiresAt?: string) => !expiresAt ? "Stays until you remove it."
  : Date.parse(expiresAt) <= Date.now() ? "Expired, so visitors no longer see it." : `Visitors see it until ${when.format(new Date(expiresAt))}.`;

/** Uploads happen here; nothing is published until the settings are saved. */
export function StorySettings({ value, onChange }: { value: AdminStory[]; onChange: (next: (current: AdminStory[]) => AdminStory[]) => void }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function upload(file: File, key: string, done: (url: string) => void) {
    setBusy(key);
    setError("");
    try {
      const kind = file.type.startsWith("audio/") ? "audio" : file.type.startsWith("video/") ? "video" : "image";
      done((await directMediaUpload(file, kind)).secure_url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not upload this file.");
    } finally {
      setBusy("");
    }
  }
  const picker = (label: string, accept: string, key: string, done: (url: string) => void) => (
    <label className="border-input hover:bg-muted focus-within:ring-ring inline-flex min-h-9 cursor-pointer items-center rounded-md border px-3 text-sm focus-within:ring-2">
      {busy === key ? "Uploading…" : label}
      <input type="file" accept={accept} className="sr-only" disabled={busy !== ""}
        onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void upload(file, key, done); }} />
    </label>
  );
  const patch = (id: string, changes: Partial<AdminStory>) => onChange((list) => list.map((item) => item.id === id ? { ...item, ...changes } : item));
  const move = (index: number, by: number) => onChange((list) => {
    const next = [...list];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    return next;
  });

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">Shown when a visitor opens your avatar. With none added, or all expired, your project pictures are shown instead. Save settings to publish.</p>
      <div className="flex flex-wrap items-center gap-3">
        {value.length < maxStories && picker("Add picture or video", `${pictures},video/mp4,video/webm`, "new", (url) =>
          onChange((list) => [...list, { id: crypto.randomUUID(), mediaUrl: url, title: "New story", visible: true }]))}
        <span className="text-muted-foreground text-xs">Pictures and GIFs up to 50 MiB, MP4 or WebM up to 100 MiB</span>
      </div>
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      <ol className="space-y-3">
        {value.map((story, index) => (
          <li key={story.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[7rem_1fr]">
            <div className="bg-muted aspect-[9/16] w-28 overflow-hidden rounded-md">
              {isVideo(story.mediaUrl)
                ? <video src={story.mediaUrl} className="size-full object-cover" muted playsInline controls />
                // eslint-disable-next-line @next/next/no-img-element -- A preview of the uploaded file.
                : <img src={story.mediaUrl} alt="" className="size-full object-cover" />}
            </div>
            <div className="min-w-0 space-y-2">
              <label className="block text-sm font-medium">Name
                <Input className={field} maxLength={80} value={story.title} onChange={(event) => patch(story.id, { title: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Description
                <Textarea className={field} maxLength={300} rows={2} value={story.description ?? ""} onChange={(event) => patch(story.id, { description: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Link (optional)
                <Input className={field} maxLength={500} placeholder="/projects/quickcut or https://…" value={story.link ?? ""} onChange={(event) => patch(story.id, { link: event.target.value })} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {picker(story.songUrl ? "Change song" : "Add song", "audio/mpeg,audio/mp4,audio/ogg,audio/wav,.mp3,.m4a,.ogg,.wav", story.id, (url) => patch(story.id, { songUrl: url }))}
                {story.songUrl && <>
                  <audio src={story.songUrl} controls preload="none" className="h-9 max-w-full" />
                  <Button type="button" size="sm" variant="ghost" onClick={() => patch(story.id, { songUrl: "" })}>Remove song</Button>
                </>}
              </div>
              <label className="block text-sm font-medium">Show for
                {/* The clock starts when a length is picked; picking again restarts it. */}
                <select className={field} value={story.expiresAt ? "set" : ""}
                  onChange={(event) => patch(story.id, { expiresAt: event.target.value ? storyExpiry(Number(event.target.value)) : "" })}>
                  <option value="">Always</option>
                  {story.expiresAt && <option value="set" disabled>Timed (pick again to restart)</option>}
                  {storyLifetimes.map(({ hours, label }) => <option key={hours} value={hours}>{label}</option>)}
                </select>
                <span className="text-muted-foreground mt-1 block text-xs font-normal">{lifeLabel(story.expiresAt)}</span>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="mr-auto inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={story.visible} onChange={(event) => patch(story.id, { visible: event.target.checked })} />Show on site</label>
                <Button type="button" variant="ghost" size="icon" aria-label={`Move ${story.title} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" aria-hidden="true" /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Move ${story.title} down`} disabled={index === value.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" aria-hidden="true" /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${story.title}`} onClick={() => onChange((list) => list.filter((item) => item.id !== story.id))}><Trash2 className="size-4" aria-hidden="true" /></Button>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
