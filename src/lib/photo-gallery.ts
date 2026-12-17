export type GalleryPhoto = { id: string; url: string; alt: string; visible: boolean };
export type GalleryFolder = { id: string; name: string; photos: GalleryPhoto[] };
export type DisplayPhoto = Omit<GalleryPhoto, "visible">;
export type PhotoGallery = {
  folders: GalleryFolder[];
  activeFolder: string;
  showLibrary?: boolean;
  showPolaroid?: boolean;
  showFilmStrip?: boolean;
  polaroid?: DisplayPhoto;
  filmStrip?: { label: string; frames: DisplayPhoto[] };
};

export const emptyPhotoGallery: PhotoGallery = { folders: [], activeFolder: "" };

function validateDisplayPhoto(photo: DisplayPhoto): DisplayPhoto {
  if (!photo || typeof photo.id !== "string" || !/^[\w-]{1,64}$/.test(photo.id) ||
    typeof photo.url !== "string" || photo.url.length > 500 ||
    !/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./%-]+$/.test(photo.url) ||
    typeof photo.alt !== "string" || photo.alt.length > 200)
    throw new Error("Choose valid photos from the image library.");
  return { id: photo.id, url: photo.url, alt: photo.alt.trim() };
}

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
      const display = validateDisplayPhoto(photo);
      if (photoIds.has(display.id) || typeof photo.visible !== "boolean")
        throw new Error("Choose valid photos from the image library.");
      photoIds.add(photo.id);
      return { ...display, visible: photo.visible };
    });
    return { id: folder.id, name: folder.name.trim(), photos };
  });
  if (value.activeFolder && !ids.has(value.activeFolder)) throw new Error("Choose an existing gallery folder.");
  const result: PhotoGallery = { folders, activeFolder: value.activeFolder };
  for (const key of ["showLibrary", "showPolaroid", "showFilmStrip"] as const) {
    if (value[key] !== undefined) {
      if (typeof value[key] !== "boolean") throw new Error("Photo component visibility must be true or false.");
      result[key] = value[key];
    }
  }
  if (value.polaroid !== undefined) result.polaroid = validateDisplayPhoto(value.polaroid);
  if (value.filmStrip !== undefined) {
    const strip = value.filmStrip;
    if (!strip || typeof strip.label !== "string" || strip.label.length > 80 ||
      !Array.isArray(strip.frames) || strip.frames.length > 12) throw new Error("Film Strip supports up to 12 photos and an 80-character label.");
    const frames = strip.frames.map(validateDisplayPhoto);
    if (new Set(frames.map((frame) => frame.id)).size !== frames.length) throw new Error("Choose each Film Strip photo once.");
    result.filmStrip = { label: strip.label.trim(), frames };
  }
  return result;
}
