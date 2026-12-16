"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/rare-toast";
import { savePhotoGallery } from "@/lib/admin/client";
import type { MediaAsset } from "@/lib/admin/media-service";
import { emptyPhotoGallery, type GalleryPhoto, type PhotoGallery } from "@/lib/photo-gallery";

export function PhotoGalleryManager({ initial = emptyPhotoGallery, children }: {
  initial?: PhotoGallery;
  children: (addPhoto?: (asset: MediaAsset) => void) => ReactNode;
}) {
  const [gallery, setGallery] = useState(initial);
  const [selected, setSelected] = useState(initial.activeFolder || initial.folders[0]?.id || "");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const folder = gallery.folders.find((item) => item.id === selected);

  function addFolder() {
    if (!name.trim() || gallery.folders.length >= 20) return;
    const id = crypto.randomUUID();
    setGallery((current) => ({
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
    if (!folder || folder.photos.some((photo) => photo.id === asset.id)) return;
    if (folder.photos.length >= 50) {
      toast.error("This folder already has 50 photos.");
      return;
    }
    updatePhotos((photos) => [...photos, { id: asset.id, url: asset.url, alt: "", visible: false }]);
    toast.success("Photo added. Select it to display it in Gallery.");
  }

  async function save() {
    setSaving(true);
    try {
      const result = await savePhotoGallery(gallery);
      setGallery(result.gallery);
      if (result.revalidated) toast.success("Homepage gallery saved.");
      else toast.warning("Gallery saved. The public page may take a moment to update.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the gallery.");
    } finally {
      setSaving(false);
    }
  }

  return <>
    <fieldset disabled={saving} className="mb-6 space-y-4 rounded-xl border p-4">
      <legend className="px-1 font-semibold">Homepage photo gallery</legend>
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
        <Button type="button" onClick={() => void save()}>{saving ? "Saving…" : "Save gallery"}</Button>
      </>}
    </fieldset>
    {children(folder && !saving ? addPhoto : undefined)}
  </>;
}
