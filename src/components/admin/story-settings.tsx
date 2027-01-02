"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowDown, ArrowUp, Trash2 } from "@/components/icons";
import { directMediaUpload, isVideoFile, maxVideoBytes, needsConversion } from "@/lib/admin/direct-upload";
import { SongClip } from "./song-clip";
import { StoryReplies } from "./story-replies";
import { UploadProgress, type UploadStep } from "./upload-progress";
import { defaultClip, maxStories, storyExpiry, storyLifetimes, type AdminStory } from "@/lib/stories";

const field = "border-input bg-background mt-1 w-full rounded-md border px-3 py-2 text-sm";
const pictures = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const isVideo = (url: string) => url.includes("/video/upload/");
const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const lifeLabel = (expiresAt?: string) => !expiresAt ? "Stays until you remove it."
  : Date.parse(expiresAt) <= Date.now() ? "Expired, so visitors no longer see it." : `Visitors see it until ${when.format(new Date(expiresAt))}.`;

/** Uploads happen here; nothing is published until the settings are saved. */
export function StorySettings({ value, onChange }: { value: AdminStory[]; onChange: (next: (current: AdminStory[]) => AdminStory[]) => void }) {
  const [busy, setBusy] = useState("");
  const [active, setActive] = useState<{ step: UploadStep; file: File; count?: string }>();
  const [error, setError] = useState("");

  /** Uploads one file after another. One that fails is named, and the rest carry on. */
  async function upload(files: File[], key: string, done: (url: string, file: File) => void) {
    setBusy(key);
    setError("");
    const failed: string[] = [];
    for (const [index, file] of files.entries()) {
      const count = files.length > 1 ? `${index + 1} of ${files.length}` : undefined;
      const report = (stage: UploadStep["stage"], part: number, sent = file) => setActive({ step: { stage, part }, file: sent, count });
      report("uploading", 0);
      try {
        const kind = file.type.startsWith("audio/") ? "audio" : isVideoFile(file) ? "video" : "image";
        let ready = file;
        if (kind === "video" && needsConversion(file)) {
          const { compressVideo } = await import("@/lib/admin/compress-video");
          ready = await compressVideo(file, { maxBytes: maxVideoBytes, signal: new AbortController().signal, onProgress: (part) => report("preparing", part) });
        }
        done((await directMediaUpload(ready, kind, "main", (part) => report("uploading", part, ready))).secure_url, file);
      } catch (cause) {
        failed.push(`${file.name}: ${cause instanceof Error ? cause.message : "Could not upload this file."}`);
      }
    }
    setError(failed.join(" "));
    setActive(undefined);
    setBusy("");
  }
  const picker = (label: string, accept: string, key: string, done: (url: string, file: File) => void, most = 1) => (
    <label className="border-input hover:bg-muted focus-within:ring-ring inline-flex min-h-9 cursor-pointer items-center rounded-md border px-3 text-sm focus-within:ring-2">
      {busy === key ? "Please wait…" : label}
      <input type="file" accept={accept} multiple={most > 1} className="sr-only" disabled={busy !== ""}
        onChange={(event) => { const files = [...(event.target.files ?? [])].slice(0, most); event.target.value = ""; if (files.length) void upload(files, key, done); }} />
    </label>
  );
  const progress = active && <UploadProgress step={active.step} name={active.file.name} bytes={active.file.size} count={active.count} />;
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
        {value.length < maxStories && picker(value.length ? "Add more stories" : "Add stories", `${pictures},video/mp4,video/webm,video/quicktime`, "new", (url) =>
          onChange((list) => [...list, { id: crypto.randomUUID(), mediaUrl: url, title: "New story", visible: true }]), maxStories - value.length)}
        <span className="text-muted-foreground text-xs">{value.length} of {maxStories}. You can select several files at once. Pictures and GIFs up to 50 MB; MP4, MOV or WebM, and anything over 100 MB is compressed first.</span>
      </div>
      {active && busy === "new" && progress}
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      <ol className="space-y-3">
        {value.map((story, index) => (
          <li key={story.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[7rem_1fr]">
            <div className="w-28 space-y-2">
            <div className="bg-muted aspect-[9/16] w-28 overflow-hidden rounded-md">
              {isVideo(story.mediaUrl)
                ? <video src={story.mediaUrl} className="size-full object-cover" muted playsInline controls />
                // eslint-disable-next-line @next/next/no-img-element -- A preview of the uploaded file.
                : <img src={story.mediaUrl} alt="" className="size-full object-cover" />}
            </div>
            {/* The name, song, link, likes and replies stay with the story. */}
            {picker("Change", `${pictures},video/mp4,video/webm,video/quicktime`, `media-${story.id}`, (url) => patch(story.id, { mediaUrl: url }))}
            </div>
            <div className="min-w-0 space-y-2">
              <label className="block text-sm font-medium">Name
                <Input className={field} maxLength={80} value={story.title} onChange={(event) => patch(story.id, { title: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Description
                <Textarea className={field} maxLength={300} rows={2} value={story.description ?? ""} onChange={(event) => patch(story.id, { description: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Link (optional)
                <Input className={field} maxLength={500} placeholder="/projects/veycadre or https://…" value={story.link ?? ""} onChange={(event) => patch(story.id, { link: event.target.value })} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {picker(story.songUrl ? "Change song" : "Add song", "audio/mpeg,audio/mp4,audio/ogg,audio/wav,.mp3,.m4a,.ogg,.wav", story.id, (url, file) => patch(story.id, { songUrl: url, songStart: 0, songEnd: defaultClip, songTitle: file.name.replace(/\.\w+$/, "").replace(/_+/g, " ").slice(0, 80) }))}
                {story.songUrl && <Button type="button" size="sm" variant="ghost" onClick={() => patch(story.id, { songUrl: "", songStart: undefined, songEnd: undefined, songTitle: undefined })}>Remove song</Button>}
                {story.songUrl && <SongClip key={story.songUrl} url={story.songUrl} title={story.songTitle ?? ""} story={story.title} start={story.songStart} end={story.songEnd} onChange={(clip) => patch(story.id, clip)} />}
              </div>
              {active && (busy === story.id || busy === `media-${story.id}`) && progress}
              {story.songUrl && <label className="block text-sm font-medium">Song name
                <Input className={field} maxLength={80} placeholder="Song, Artist" value={story.songTitle ?? ""} onChange={(event) => patch(story.id, { songTitle: event.target.value })} />
              </label>}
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
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={story.visible} onChange={(event) => patch(story.id, { visible: event.target.checked })} />Show on site</label>
                <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(story.whole)} onChange={(event) => patch(story.id, { whole: event.target.checked })} />Show the whole picture</label>
                <Button type="button" variant="ghost" size="icon" className="ml-auto" aria-label={`Move ${story.title} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" aria-hidden="true" /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Move ${story.title} down`} disabled={index === value.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" aria-hidden="true" /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${story.title}`} onClick={() => onChange((list) => list.filter((item) => item.id !== story.id))}><Trash2 className="size-4" aria-hidden="true" /></Button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <StoryReplies stories={value} />
    </div>
  );
}
