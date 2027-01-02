/** Longer than any picture is shown on the site, including on sharp screens. */
const LONGEST = 2800;
/** Anything lighter than this already uploads quickly. */
const LIGHT = 1024 * 1024;

export function fitWithin(width: number, height: number, longest = LONGEST) {
  const scale = Math.min(1, longest / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Makes a lighter copy of a large photo before it is sent. A phone photo is often ten times bigger than the site needs.
 * The copy also leaves out the location a phone stores in the file. Returns the original when a copy would not help.
 */
export async function shrinkImage(file: File): Promise<File> {
  // GIFs may move and PNGs may be see-through or hold fine text.
  if (file.size < LIGHT || !["image/jpeg", "image/webp", "image/avif"].includes(file.type) || typeof createImageBitmap === "undefined") return file;
  try {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    const size = fitWithin(picture.width, picture.height);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.imageSmoothingQuality = "high";
    context.drawImage(picture, 0, 0, size.width, size.height);
    picture.close();
    // A see-through WebP or AVIF would turn black as a JPEG.
    const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.9));
    if (!blob || blob.type !== type || blob.size > file.size * 0.9) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + (type === "image/jpeg" ? ".jpg" : ".webp"), { type });
  } catch {
    return file;
  }
}
