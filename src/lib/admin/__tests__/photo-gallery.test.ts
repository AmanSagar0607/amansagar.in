import { validateSiteSettings, defaultSiteSettings } from "../site-settings";
import { newestFirst, parseTags, validatePhotoGallery } from "@/lib/photo-gallery";

const folder = {
  id: "travel",
  name: "Travel",
  photos: [
    { id: "one", url: "https://res.cloudinary.com/example/image/upload/v123/Aman-Portfolio/one.jpg", alt: "A mountain", visible: true },
    { id: "two", url: "https://res.cloudinary.com/example/image/upload/v123/Aman-Portfolio/two.jpg", alt: "A lake", visible: false },
  ],
};

it("keeps the selected folder and each photo's visibility in site settings", () => {
  const gallery = { activeFolder: folder.id, folders: [folder] };
  expect(validateSiteSettings({ ...defaultSiteSettings, photoGallery: gallery }).photoGallery).toEqual(gallery);
});

const clip = "https://res.cloudinary.com/example/video/upload/v124/Aman-Portfolio-Video/clip.mp4";

it("keeps a photo's story, place, tags and pin, and drops empty ones", () => {
  const photo = { ...folder.photos[0], note: " Cold morning ", place: "Manali", tags: ["Travel", "travel", "Snow"], pinned: true, width: 800, height: 1200 };
  const plain = { ...folder.photos[1], note: " ", place: "", tags: [], pinned: false };
  const [first, second] = validatePhotoGallery({ activeFolder: "", folders: [{ ...folder, photos: [photo, plain] }] }).folders[0].photos;
  expect(first).toEqual({ ...photo, note: "Cold morning", tags: ["Travel", "Snow"] });
  expect(second).toEqual(folder.photos[1]);
});

it("accepts videos in a folder but not in the Polaroid", () => {
  const video = { id: "clip", url: clip, alt: "", visible: true };
  expect(validatePhotoGallery({ activeFolder: "", folders: [{ ...folder, photos: [video] }] }).folders[0].photos).toEqual([video]);
  expect(() => validatePhotoGallery({ activeFolder: "", folders: [], polaroid: video })).toThrow();
});

it("puts pinned photos first, then the newest upload", () => {
  const at = (version: number, pinned?: boolean) => ({ url: `https://res.cloudinary.com/example/image/upload/v${version}/a.jpg`, pinned });
  expect(newestFirst([at(1), at(3), at(2, true)]).map(({ url }) => url.match(/v(\d)/)![1])).toEqual(["2", "3", "1"]);
});

it("reads tags from typed text", () => {
  expect(parseTags("memes, Anime ,, MEMES,  one   piece")).toEqual(["memes", "Anime", "one piece"]);
});

it("rejects unknown active folders and non-library image URLs", () => {
  expect(() => validatePhotoGallery({ activeFolder: "unknown", folders: [folder] })).toThrow();
  const photos = [{ ...folder.photos[0], url: "https://example.com/photo.jpg" }];
  expect(() => validatePhotoGallery({ activeFolder: folder.id, folders: [{ ...folder, photos }] })).toThrow();
});

it("accepts only a video as the Veycadre film", () => {
  const film = { id: "film", url: clip, alt: "" };
  expect(validatePhotoGallery({ activeFolder: "", folders: [], veycadreFilm: film }).veycadreFilm).toEqual(film);
  expect(() => validatePhotoGallery({ activeFolder: "", folders: [], veycadreFilm: { ...film, url: folder.photos[0].url } })).toThrow();
});
