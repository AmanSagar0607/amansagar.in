import { validateSiteSettings, defaultSiteSettings } from "../site-settings";
import { validatePhotoGallery } from "@/lib/photo-gallery";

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

it("rejects unknown active folders and non-library image URLs", () => {
  expect(() => validatePhotoGallery({ activeFolder: "unknown", folders: [folder] })).toThrow();
  const photos = [{ ...folder.photos[0], url: "https://example.com/photo.jpg" }];
  expect(() => validatePhotoGallery({ activeFolder: folder.id, folders: [{ ...folder, photos }] })).toThrow();
});
