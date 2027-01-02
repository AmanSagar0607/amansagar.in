export type GalleryPhoto = {
  id: string; url: string; visible: boolean;
  /** The title, which is also read out in place of the picture. */
  alt: string;
  /** Where it was taken. */
  place?: string;
  /** The story behind it. */
  note?: string;
  /** Each tag becomes a tab above the photos. */
  tags?: string[];
  pinned?: boolean;
  /** Videos only: play with sound where the browser allows it. */
  sound?: boolean;
  width?: number;
  height?: number;
};
export type GalleryFolder = { id: string; name: string; photos: GalleryPhoto[] };
export type DisplayPhoto = Pick<GalleryPhoto, "id" | "url" | "alt">;
export type PhotoGallery = {
  folders: GalleryFolder[];
  activeFolder: string;
  showLibrary?: boolean;
  showPolaroid?: boolean;
  showFilmStrip?: boolean;
  polaroid?: DisplayPhoto;
  /** Plays on the Veycadre card and page in place of the built-in film. */
  veycadreFilm?: DisplayPhoto;
  filmStrip?: { label: string; frames: DisplayPhoto[] };
};

export const emptyPhotoGallery: PhotoGallery = { folders: [], activeFolder: "" };

export const maxFolderPhotos = 200;
export const maxTags = 5;

export const isVideoUrl = (url: string) => url.includes("/video/upload/");

/** Cloudinary stamps the upload time into each URL as its version. */
export const uploadedAt = (url: string) => Number(url.match(/\/upload\/v(\d+)\//)?.[1] ?? 0);

/** A lighter copy made by Cloudinary, such as an animated WebP for a GIF. */
export const resized = (url: string, options: string) => url.replace("/upload/", `/upload/${options}/`);
export const videoPoster = (url: string) => resized(url, "so_0,w_1280,c_limit,q_auto").replace(/\.\w+$/, ".jpg");

/** Pinned items first, then the newest upload. */
export function newestFirst<T extends { url: string; pinned?: boolean }>(photos: T[]): T[] {
  return [...photos].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || uploadedAt(b.url) - uploadedAt(a.url));
}

/** Splits "memes, anime" into tags and drops repeats that differ only in case. */
export function parseTags(text: string): string[] {
  const tags = new Map<string, string>();
  for (const part of text.split(",")) {
    const tag = part.trim().replace(/\s+/g, " ").slice(0, 30);
    if (tag && !tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag);
  }
  return [...tags.values()].slice(0, maxTags);
}

function validateDetails(photo: GalleryPhoto): Partial<GalleryPhoto> {
  const details: Partial<GalleryPhoto> = {};
  for (const [key, limit] of [["place", 80], ["note", 600]] as const) {
    const value = photo[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || value.length > limit) throw new Error(`Keep the photo ${key} under ${limit} characters.`);
    if (value.trim()) details[key] = value.trim();
  }
  if (photo.tags !== undefined) {
    if (!Array.isArray(photo.tags) || photo.tags.length > maxTags || photo.tags.some((tag) => typeof tag !== "string" || tag.length > 30))
      throw new Error(`A photo can have up to ${maxTags} short tags.`);
    const tags = parseTags(photo.tags.join(","));
    if (tags.length) details.tags = tags;
  }
  if (photo.pinned !== undefined && typeof photo.pinned !== "boolean") throw new Error("Pinned must be true or false.");
  if (photo.pinned) details.pinned = true;
  if (photo.sound !== undefined && typeof photo.sound !== "boolean") throw new Error("Sound must be true or false.");
  if (photo.sound && isVideoUrl(photo.url)) details.sound = true;
  const { width, height } = photo;
  if (width !== undefined && height !== undefined) {
    if (![width, height].every((side) => Number.isInteger(side) && side > 0 && side <= 30000)) throw new Error("Invalid photo size.");
    Object.assign(details, { width, height });
  }
  return details;
}

function validateDisplayPhoto(photo: DisplayPhoto, videos = false): DisplayPhoto {
  if (!photo || typeof photo.id !== "string" || !/^[\w-]{1,64}$/.test(photo.id) ||
    typeof photo.url !== "string" || photo.url.length > 500 ||
    !/^https:\/\/res\.cloudinary\.com\/[\w-]+\/(image|video)\/upload\/[\w./%-]+$/.test(photo.url) || (!videos && isVideoUrl(photo.url)) ||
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
      folder.name.length > 80 || !Array.isArray(folder.photos) || folder.photos.length > maxFolderPhotos)
      throw new Error(`A folder needs a name and can hold up to ${maxFolderPhotos} photos and videos.`);
    ids.add(folder.id);
    const photoIds = new Set<string>();
    const photos = folder.photos.map((photo) => {
      const display = validateDisplayPhoto(photo, true);
      if (photoIds.has(display.id) || typeof photo.visible !== "boolean")
        throw new Error("Choose valid photos from the image library.");
      photoIds.add(photo.id);
      return { ...display, visible: photo.visible, ...validateDetails(photo) };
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
  if (value.veycadreFilm !== undefined) {
    if (!isVideoUrl(String(value.veycadreFilm?.url))) throw new Error("Choose a video for the Veycadre film.");
    result.veycadreFilm = validateDisplayPhoto(value.veycadreFilm, true);
  }
  if (value.filmStrip !== undefined) {
    const strip = value.filmStrip;
    if (!strip || typeof strip.label !== "string" || strip.label.length > 80 ||
      !Array.isArray(strip.frames) || strip.frames.length > 12) throw new Error("Film Strip supports up to 12 photos and an 80-character label.");
    const frames = strip.frames.map((frame) => validateDisplayPhoto(frame));
    if (new Set(frames.map((frame) => frame.id)).size !== frames.length) throw new Error("Choose each Film Strip photo once.");
    result.filmStrip = { label: strip.label.trim(), frames };
  }
  return result;
}
