"use client";

import { toast } from "@/components/ui/rare-toast";
import { copyWithFeedback } from "@/lib/copy-with-feedback";
import { Input as FormInput } from "@/components/ui/input";

import { useRef, useState } from "react";
import Image from "next/image";
import { Clipboard, ImagePlus, Pencil, Search, Trash2 } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UploadProgress } from "./upload-progress";
import { isHeavyVideo, isVideoFile, maxVideoBytes, needsConversion } from "@/lib/admin/direct-upload";
import type { MediaAsset, MediaPage } from "@/lib/admin/media-service";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type MediaActions = {
  list: (cursor: string) => Promise<MediaPage>;
  upload: (file: File, destination?: string, onProgress?: (part: number) => void) => Promise<MediaAsset>;
  rename?: (id: string, name: string) => Promise<MediaAsset>;
  delete?: (id: string) => Promise<void>;
};
const megabytes = (bytes: number) => `${Math.round(bytes / 1024 / 1024)} MB`;

/** Displays the authenticated provider's assets. Network operations are supplied by the protected route. */
export function MediaLibrary({
  initial,
  actions,
  onSelect,
  selectLabel = "Select",
  videos = false,
  compact = false,
  references = {},
}: {
  initial: MediaPage;
  actions: MediaActions;
  onSelect?: (asset: MediaAsset) => void;
  selectLabel?: string;
  videos?: boolean;
  compact?: boolean;
  references?: Record<string, string[]>;
}) {
  const noun = videos ? "video" : "image";
  const title = videos ? "Video" : "Image";
  const [destination, setDestination] = useState("main");
  const [personalFolder, setPersonalFolder] = useState("");
  const [pendingFile, setPendingFile] = useState<File>();
  const [uploading, setUploading] = useState(false);
  /** From 0 to 1 while a video is being made smaller. */
  const [compressed, setCompressed] = useState<number>();
  const compression = useRef<AbortController>(null);
  const [sent, setSent] = useState(0);
  const convert = videos && pendingFile !== undefined && needsConversion(pendingFile);
  const [folderFilter, setFolderFilter] = useState("all");
  const [assets, setAssets] = useState(initial.assets);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [renameTarget, setRenameTarget] = useState<MediaAsset | null>(null);
  const [renameName, setRenameName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const filtered = assets.filter(asset => folderFilter === "all" ||
    (folderFilter === "personal" ? asset.publicId.startsWith("Aman-Portfolio/personal/") : !asset.publicId.startsWith("Aman-Portfolio/personal/"))).filter((asset) =>
    `${asset.displayName ?? ""} ${asset.publicId}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  async function loadMore() {
    if (!cursor) return;
    setBusy(true);
    setError("");
    try {
      const page = await actions.list(cursor);
      setAssets((current) => [
        ...current,
        ...page.assets.filter(
          (asset) => !current.some((existing) => existing.id === asset.id),
        ),
      ]);
      setCursor(page.nextCursor);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load more media.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function upload(file: File | undefined, smaller = false) {
    if (!file) return;
    if (videos && !isVideoFile(file)) {
      setError("Choose an MP4, MOV or WebM video.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    setSent(0);
    setUploading(true);
    try {
      const target = destination === "main" ? "main" : "personal" + (personalFolder.trim() ? "/" + personalFolder.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "");
      let ready = file;
      if (videos && (smaller || needsConversion(file))) {
        const controller = new AbortController();
        compression.current = controller;
        setCompressed(0);
        try {
          const { compressVideo } = await import("@/lib/admin/compress-video");
          ready = await compressVideo(file, { maxBytes: maxVideoBytes, signal: controller.signal, onProgress: setCompressed });
        } catch (cause) {
          if (controller.signal.aborted) return;
          throw cause;
        } finally {
          setCompressed(undefined);
        }
        // Keep the smaller copy, so a failed upload can be retried without compressing again.
        setPendingFile(ready);
      }
      const asset = await actions.upload(ready, target, setSent);
      setAssets((current) => [
        asset,
        ...current.filter((existing) => existing.id !== asset.id),
      ]);
      const done = title + (ready === file ? " uploaded." : ` prepared, from ${megabytes(file.size)} to ${megabytes(ready.size)} and uploaded.`);
      setMessage(done);
      toast.success(done);
      setPendingFile(undefined);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not upload this file.",
      );
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }
  async function copy(asset: MediaAsset) {
    setError("");
    setMessage("");
    try {
      await copyWithFeedback(asset.url);
      setMessage(title + " URL copied.");
    } catch {
      setError(
        "Could not copy the URL. You can open the file and copy its address.",
      );
    }
  }
  async function rename() {
    if (!renameTarget || !actions.rename) return;
    setBusy(true);
    setError("");
    try {
      const updated = await actions.rename(renameTarget.id, renameName);
      setAssets((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setRenameTarget(null);
      setMessage("Image name updated. Its public URL is unchanged.");
      toast.success("Image name updated. Its public URL is unchanged.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not rename this file.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleteTarget || !actions.delete) return;
    setBusy(true);
    setError("");
    try {
      await actions.delete(deleteTarget.id);
      setAssets((current) =>
        current.filter((item) => item.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
      setMessage(title + " deleted.");
      toast.success(title + " deleted.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not delete this file.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {compact ? "Media library" : videos ? "Public videos" : "Public images"}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {videos ? "MP4, MOV or WebM. Anything over 100 MB is compressed here before it uploads. Anyone with the URL can view a video." : "Browse Main images and separate personal folders."}
          </p>
        </div>
        <label className="bg-primary text-primary-foreground hover:bg-primary/90 focus-within:ring-ring inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-4 text-sm font-medium focus-within:ring-2">
          <ImagePlus className="size-4" aria-hidden />
          Upload {noun}
          <FormInput
            className="sr-only"
            type="file"
            accept={videos ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp,image/gif,image/avif"}
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              setPendingFile(file);
            }}
          />
        </label>
      </div>
      {!videos && <>
      <p className="text-muted-foreground text-xs">
        Images uploaded here are publicly accessible. JPEG, PNG, WebP, GIF or
        AVIF; maximum 50 MiB.
      </p>
      <label className="flex items-center gap-3 text-sm">Browse
        <select className="rounded-md border bg-background p-2" value={folderFilter} onChange={event => setFolderFilter(event.target.value)}>
          <option value="all">All folders</option><option value="main">Main</option><option value="personal">Personal folders</option>
        </select>
      </label>
      </>}
      <Dialog open={!!pendingFile} onOpenChange={open => { if (!open && !uploading) setPendingFile(undefined); }}>
        <DialogContent onEscapeKeyDown={event => { if (uploading) event.preventDefault(); }} onInteractOutside={event => { if (uploading) event.preventDefault(); }}>
          <DialogHeader><DialogTitle>{uploading ? "Uploading your " + noun : videos ? "Upload public video" : "Choose where to save"}</DialogTitle>
            <DialogDescription>{pendingFile?.name}</DialogDescription></DialogHeader>
          {uploading ? <UploadProgress step={compressed !== undefined ? { stage: "preparing", part: compressed } : { stage: "uploading", part: sent }}
            name={pendingFile?.name ?? ""} bytes={pendingFile?.size ?? 0} onCancel={compressed !== undefined ? () => compression.current?.abort() : undefined} /> : <>
            {!videos && <label className="grid gap-2 text-sm">Save to
              <select className="rounded-md border bg-background p-2" value={destination} onChange={event => setDestination(event.target.value)}>
                <option value="main">Main · project and website images</option><option value="personal">Personal · personal gallery photos</option>
              </select>
            </label>}
            {destination === "personal" && <label className="grid gap-2 text-sm">Personal folder name (optional)
              <FormInput value={personalFolder} maxLength={60} placeholder="travel" onChange={event => setPersonalFolder(event.target.value)} />
            </label>}
            {convert && <p className="text-sm text-muted-foreground">
              {pendingFile.size > maxVideoBytes ? `This video is ${megabytes(pendingFile.size)}, and storage accepts up to ${megabytes(maxVideoBytes)}. It will be compressed first,` : "This video format needs converting to MP4 first,"} at up to 1080p, to look as close to the original as possible. Your own file is not changed.
            </p>}
            {videos && !convert && pendingFile && isHeavyVideo(pendingFile) && <>
              <p className="text-sm text-muted-foreground">This video is {megabytes(pendingFile.size)}. Making it smaller first is quicker on a slow connection, and keeps it at up to 1080p.</p>
              <Button type="button" disabled={busy} onClick={() => void upload(pendingFile, true)}>Make smaller and upload</Button>
            </>}
            <Button type="button" variant={videos && !convert && pendingFile && isHeavyVideo(pendingFile) ? "outline" : "default"} disabled={busy} onClick={() => void upload(pendingFile)}>{convert ? (pendingFile.size > maxVideoBytes ? "Compress and upload" : "Convert and upload") : (videos && pendingFile && isHeavyVideo(pendingFile) ? "Upload the original" : "Upload " + noun)}</Button>
          </>}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        </DialogContent>
      </Dialog>
      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-500/50 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-muted-foreground text-sm">
          {message}
        </p>
      )}
      <label className="relative block max-w-sm">
        <span className="sr-only">Search loaded media</span>
        <Search
          aria-hidden
          className="text-muted-foreground absolute top-3 left-3 size-4"
        />
        <FormInput
          type="search"
          className="border-input bg-background focus-visible:ring-ring min-h-10 w-full rounded-md border py-2 pr-3 pl-10 text-sm focus-visible:ring-2 focus-visible:outline-none"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search loaded media"
        />
      </label>
      {filtered.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((asset) => (
            <li key={asset.id}>
              <Card className="h-full gap-0 overflow-hidden py-0">
                <div className="bg-muted relative aspect-video">
                  {videos ? (
                    <video controls playsInline preload="metadata" aria-label={asset.displayName || asset.publicId} src={asset.url} className="size-full object-contain" />
                  ) : <Image
                    src={asset.url}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover"
                  />}
                </div>
                <CardContent className="space-y-3 p-4">
                  <p
                    className="truncate text-sm font-medium"
                    title={asset.publicId}
                  >
                    {asset.displayName || asset.publicId.split("/").at(-1)}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {asset.format.toUpperCase()} Â·{" "}
                    {(asset.bytes / 1024).toFixed(0)} KB
                    {asset.width && asset.height
                      ? ` Â· ${asset.width} Ã— ${asset.height}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void copy(asset)}
                    >
                      <Clipboard />
                      Copy URL
                    </Button>
                    {onSelect && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onSelect(asset)}
                      >
                        {selectLabel}
                      </Button>
                    )}
                    {actions.rename && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRenameTarget(asset);
                          setRenameName(
                            asset.displayName ||
                              asset.publicId.split("/").at(-1) ||
                              "",
                          );
                        }}
                      >
                        <Pencil /> Rename
                        <span className="sr-only"> {asset.displayName}</span>
                      </Button>
                    )}
                    {actions.delete && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeleteTarget(asset)}
                      >
                        <Trash2 /> Delete
                        <span className="sr-only"> {asset.displayName}</span>
                      </Button>
                    )}
                    <Button asChild size="sm" variant="ghost">
                      <a
                        href={asset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View<span className="sr-only"> {asset.publicId}</span>
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center text-sm">
          {query
            ? "No loaded media matches your search."
            : videos ? "No videos uploaded yet." : "No images in the portfolio media folder yet."}
        </p>
      )}
      {cursor && (
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => void loadMore()}
        >
          {busy ? "Loadingâ€¦" : "Load more"}
        </Button>
      )}
      <Dialog
        open={!!renameTarget}
        onOpenChange={(open) => {
          if (!open && !busy) setRenameTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename image</DialogTitle>
            <DialogDescription>
              This changes the library name only. The image URL used by
              published content stays the same.
            </DialogDescription>
          </DialogHeader>
          <label className="text-sm font-medium">
            Image name
            <FormInput
              value={renameName}
              maxLength={120}
              onChange={(event) => setRenameName(event.target.value)}
            />
          </label>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setRenameTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={busy || !renameName.trim()}
              onClick={() => void rename()}
            >
              {busy ? "Savingâ€¦" : "Save name"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !busy) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this {noun}?</DialogTitle>
            <DialogDescription>
              <strong>
                {deleteTarget?.displayName || deleteTarget?.publicId}
              </strong>{" "}
              will be removed from public {noun} storage. Cached copies may
              remain temporarily. Any content using this URL, including Stories, will stop displaying the {noun}. Update those references before
              continuing.
            </DialogDescription>
          </DialogHeader>
          {deleteTarget && (references[deleteTarget.id]?.length ?? 0) > 0 && (
            <div className="rounded-md border p-3 text-sm">
              <p className="font-medium">Found in</p>
              <ul className="text-muted-foreground mt-1 list-inside list-disc">
                {references[deleteTarget.id].map((reference) => (
                  <li key={reference}>{reference}</li>
                ))}
              </ul>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busy}
              onClick={() => void remove()}
            >
              {busy ? "Deletingâ€¦" : "Delete " + noun}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
