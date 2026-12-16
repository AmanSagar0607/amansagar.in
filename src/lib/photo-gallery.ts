export type GalleryPhoto = { id: string; url: string; alt: string; visible: boolean };
export type GalleryFolder = { id: string; name: string; photos: GalleryPhoto[] };
export type PhotoGallery = { folders: GalleryFolder[]; activeFolder: string };

export const emptyPhotoGallery: PhotoGallery = { folders: [], activeFolder: "" };

export function validatePhotoGallery(input: unknown): PhotoGallery {
  const value = input as PhotoGallery;
  if (!value || !Array.isArray(value.folders) || value.folders.length > 20 ||
    typeof value.activeFolder !== "string") throw new Error("Invalid photo gallery.");
  const ids = new Set<string>();
  const folders = value.folders.map((folder) => {
    if (!folder || typeof folder.id !== "string" || !/^[\w-]{1,64}$/.test(folder.id) ||
      ids.has(folder.id) || typeof folder.name !== "string" || !folder.name.trim() ||
      folder.name.length > 80 || !Array.isArray(folder.photos) || folder.photos.length > 50)
      throw new Error("A folder needs a name and can hold up to 50 photos.");
    ids.add(folder.id);
    const photoIds = new Set<string>();
    const photos = folder.photos.map((photo) => {
      if (!photo || typeof photo.id !== "string" || !/^[\w-]{1,64}$/.test(photo.id) ||
        photoIds.has(photo.id) || typeof photo.url !== "string" || photo.url.length > 500 ||
        !/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./%-]+$/.test(photo.url) ||
        typeof photo.alt !== "string" || photo.alt.length > 200 || typeof photo.visible !== "boolean")
        throw new Error("Choose valid photos from the image library.");
      photoIds.add(photo.id);
      return { id: photo.id, url: photo.url, alt: photo.alt.trim(), visible: photo.visible };
    });
    return { id: folder.id, name: folder.name.trim(), photos };
  });
  if (value.activeFolder && !ids.has(value.activeFolder)) throw new Error("Choose an existing gallery folder.");
  return { folders, activeFolder: value.activeFolder };
}
