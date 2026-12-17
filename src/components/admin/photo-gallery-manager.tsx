"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/rare-toast";
import { savePhotoGallery } from "@/lib/admin/client";
import type { MediaAsset } from "@/lib/admin/media-service";
import { emptyPhotoGallery, type GalleryPhoto, type PhotoGallery } from "@/lib/photo-gallery";

const destinations = [["folder", "Library"], ["polaroid", "Polaroid"], ["film-strip", "Film Strip"], ["share", "Share a file"]] as const;
type Destination = (typeof destinations)[number][0];

export function PhotoGalleryManager({ initial = emptyPhotoGallery, children }: {
  initial?: PhotoGallery;
  children: (addPhoto?: (asset: MediaAsset) => void, selectLabel?: string) => ReactNode;
}) {
  const [gallery, setGallery] = useState(initial);
  const [selected, setSelected] = useState(initial.activeFolder || initial.folders[0]?.id || "");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [destination, setDestination] = useState<Destination>("folder");
  const [shareUrl, setShareUrl] = useState("");
  const folder = gallery.folders.find((item) => item.id === selected);
  const strip = gallery.filmStrip ?? { label: "", frames: [] };

  function addFolder() {
    if (!name.trim() || gallery.folders.length >= 20) return;
    const id = crypto.randomUUID();
    setGallery((current) => ({
      ...current,
      activeFolder: current.folders.length ? current.activeFolder : id,
      folders: [...current.folders, { id, name: name.trim(), photos: [] }],
    }));
    setSelected(id);
    setName("");
  }

  function updatePhotos(update: (photos: GalleryPhoto[]) => GalleryPhoto[]) {
    setGallery((current) => ({ ...current, folders: current.folders.map((item) =>
      item.id === selected ? { ...item, photos: update(item.photos) } : item,
    ) }));
  }

  function addPhoto(asset: MediaAsset) {
    if (destination === "share") {
      setShareUrl(asset.url);
      return;
    }
    const photo = { id: asset.id, url: asset.url, alt: "" };
    if (destination === "polaroid") {
      setGallery((current) => ({ ...current, polaroid: photo }));
      return;
    }
    if (destination === "film-strip") {
      if (strip.frames.length >= 12) { toast.error("Film Strip already has 12 photos."); return; }
      if (!strip.frames.some((frame) => frame.id === photo.id)) setStripFrames([...strip.frames, photo]);
      return;
    }
    if (!folder || folder.photos.some((photo) => photo.id === asset.id)) return;
    if (folder.photos.length >= 50) {
      toast.error("This folder already has 50 photos.");
      return;
    }
    updatePhotos((photos) => [...photos, { id: asset.id, url: asset.url, alt: "", visible: false }]);
    toast.success("Photo added. Select it to display it in Gallery.");
  }

  async function copyShareLink() {
    try {
      const url = new URL(shareUrl.trim());
      if (url.protocol !== "https:" || url.username || url.password) throw new Error();
      await navigator.clipboard.writeText(url.href);
      toast.success("Share link copied.");
    } catch {
      toast.error("Could not copy. Check that the file has a public HTTPS link, or copy it manually.");
    }
  }

  function setStripFrames(frames: typeof strip.frames) {
    setGallery((current) => ({ ...current, filmStrip: { ...strip, frames } }));
  }

  function moveFrame(index: number, offset: number) {
    const frames = [...strip.frames];
    const [frame] = frames.splice(index, 1);
    frames.splice(index + offset, 0, frame);
    setStripFrames(frames);
  }

  async function save() {
    setSaving(true);
    try {
      const result = await savePhotoGallery(gallery);
      setGallery(result.gallery);
      if (result.revalidated) toast.success("Homepage photos saved.");
      else toast.warning("Photos saved. The public page may take a moment to update.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the homepage photos.");
    } finally {
      setSaving(false);
    }
  }

  return <>
    <fieldset disabled={saving} className="mb-6 space-y-4 rounded-xl border p-4">
      <legend className="px-1 font-semibold">Homepage photos</legend>
      <div role="tablist" aria-label="Photo components" className="flex flex-wrap gap-2">
        {destinations.map(([id, label]) => (
          <button key={id} type="button" role="tab" id={"tab-" + id} aria-controls={"panel-" + id}
            aria-selected={destination === id} tabIndex={destination === id ? 0 : -1}
            className="rounded-lg border px-4 py-2 text-sm aria-selected:bg-foreground aria-selected:text-background focus-visible:outline-2"
            onClick={() => setDestination(id)}
            onKeyDown={event => {
              const index = destinations.findIndex(([tab]) => tab === destination);
              const last = destinations.length - 1;
              const next = event.key === "ArrowRight" ? (index + 1) % destinations.length : event.key === "ArrowLeft" ? (index + last) % destinations.length : event.key === "Home" ? 0 : event.key === "End" ? last : -1;
              if (next < 0) return;
              event.preventDefault();
              const [tab] = destinations[next];
              setDestination(tab);
              document.getElementById("tab-" + tab)?.focus();
            }}>{label}</button>
        ))}
      </div>
      <section role="tabpanel" id="panel-folder" aria-labelledby="tab-folder" hidden={destination !== "folder"} className="space-y-4">
        <h3 className="font-medium">Library</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={gallery.showLibrary !== false} onChange={event => setGallery(current => ({ ...current, showLibrary: event.target.checked }))} />
          Show Library on homepage
        </label>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1 text-sm">
          New folder name
          <Input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} />
        </label>
        <Button type="button" variant="outline" onClick={addFolder} disabled={!name.trim() || gallery.folders.length >= 20}>Add folder</Button>
      </div>
      {gallery.folders.length > 0 && <>
        <div className="flex flex-wrap gap-3">
          <label className="grid gap-1 text-sm">
            Edit folder
            <select value={selected} onChange={(event) => setSelected(event.target.value)} className="rounded-md border bg-background p-2">
              {gallery.folders.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Folder shown on homepage
            <select value={gallery.activeFolder} onChange={(event) => setGallery({ ...gallery, activeFolder: event.target.value })} className="rounded-md border bg-background p-2">
              <option value="">No folder</option>
              {gallery.folders.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm text-muted-foreground">Add images from the library below, then select the photos you want visitors to see.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {folder?.photos.map((photo, index) => <li key={photo.id} className="flex items-center gap-3 rounded-lg border p-2">
            <Image src={photo.url} alt="" width={56} height={56} unoptimized className="size-14 rounded-md object-cover" />
            <div className="min-w-0 flex-1 space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={photo.visible} onChange={(event) => updatePhotos((photos) =>
                  photos.map((item) => item.id === photo.id ? { ...item, visible: event.target.checked } : item),
                )} />
                Show photo {index + 1}
              </label>
              <Input value={photo.alt} maxLength={200} aria-label={`Description for photo ${index + 1}`} placeholder="Describe the photo"
                onChange={(event) => updatePhotos((photos) => photos.map((item) => item.id === photo.id ? { ...item, alt: event.target.value } : item))} />
            </div>
            <Button type="button" size="sm" variant="ghost" aria-label={`Remove photo ${index + 1} from folder`}
              onClick={() => updatePhotos((photos) => photos.filter((item) => item.id !== photo.id))}>Remove</Button>
          </li>)}
        </ul>
      </>}
      </section>
      <section role="tabpanel" id="panel-polaroid" aria-labelledby="tab-polaroid" hidden={destination !== "polaroid"} className="space-y-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={gallery.showPolaroid !== false} onChange={event => setGallery(current => ({ ...current, showPolaroid: event.target.checked }))} />
          Show Polaroid on homepage
        </label>
        <h3 id="admin-polaroid" className="font-medium">Polaroid</h3>
        {gallery.polaroid ? <div className="flex items-center gap-3">
          <Image src={gallery.polaroid.url} alt="" width={56} height={56} unoptimized className="size-14 rounded-md object-cover" />
          <Input aria-label="Polaroid caption" placeholder="Photo caption" maxLength={200} value={gallery.polaroid.alt}
            onChange={(event) => setGallery({ ...gallery, polaroid: { ...gallery.polaroid!, alt: event.target.value } })} />
          <Button type="button" variant="ghost" onClick={() => setGallery({ ...gallery, polaroid: undefined })}>Remove Polaroid</Button>
        </div> : <p className="text-sm text-muted-foreground">Select a photo from the library to publish it on the homepage.</p>}
      </section>
      <section role="tabpanel" id="panel-film-strip" aria-labelledby="tab-film-strip" hidden={destination !== "film-strip"} className="space-y-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={gallery.showFilmStrip !== false} onChange={event => setGallery(current => ({ ...current, showFilmStrip: event.target.checked }))} />
          Show Film Strip on homepage
        </label>
        <h3 id="admin-film-strip" className="font-medium">Film Strip</h3>
        <Input aria-label="Film Strip label" placeholder="Roll label" maxLength={80} value={strip.label}
          onChange={(event) => setGallery({ ...gallery, filmStrip: { ...strip, label: event.target.value } })} />
        <ol className="space-y-2">
          {strip.frames.map((frame, index) => <li key={frame.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-2">
            <Image src={frame.url} alt="" width={48} height={48} unoptimized className="size-12 rounded-md object-cover" />
            <Input className="min-w-32 flex-1" aria-label={`Description for frame ${index + 1}`} placeholder="Describe this frame" maxLength={200} value={frame.alt}
              onChange={(event) => setStripFrames(strip.frames.map((item) => item.id === frame.id ? { ...item, alt: event.target.value } : item))} />
            <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => moveFrame(index, -1)}>Earlier</Button>
            <Button type="button" size="sm" variant="outline" disabled={index === strip.frames.length - 1} onClick={() => moveFrame(index, 1)}>Later</Button>
            <Button type="button" size="sm" variant="ghost" aria-label={`Remove frame ${index + 1}`} onClick={() => setStripFrames(strip.frames.filter((item) => item.id !== frame.id))}>Remove</Button>
          </li>)}
        </ol>
      </section>
      <section role="tabpanel" id="panel-share" aria-labelledby="tab-share" hidden={destination !== "share"} className="space-y-3">
        <p className="text-sm text-muted-foreground">Select an image or GIF below, or paste a public link to a video, PDF, or other file. Anyone with the link can access a public file.</p>
        <label className="block space-y-1 text-sm">
          <span>Public file link</span>
          <Input type="url" value={shareUrl} onChange={event => setShareUrl(event.target.value)} placeholder="https://…" />
        </label>
        <Button type="button" onClick={() => void copyShareLink()} disabled={!shareUrl.trim()}>Copy share link</Button>
      </section>
      {destination !== "share" && <Button type="button" onClick={() => void save()}>{saving ? "Saving…" : "Save homepage photos"}</Button>}
    </fieldset>
    {destination !== "share" && <p className="mb-3 text-sm text-muted-foreground">
      {destination === "folder" ? "Select images below to add to the Library folder." : destination === "polaroid" ? "Select one image below for the Polaroid." : "Select images below to add frames to the Film Strip."}
    </p>}
    {children(!saving && (folder || destination !== "folder") ? addPhoto : undefined, destination === "share" ? "Use share link" : "Add photo")}
  </>;
}
