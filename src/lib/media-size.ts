import "server-only";

/** Reads the pixel size of an image or video from Cloudinary, for files saved without one. An uploaded file never changes. */
export async function getMediaSize(url: string): Promise<{ width?: number; height?: number }> {
  if (!url.startsWith("https://res.cloudinary.com/")) return {};
  try {
    // A video only answers through one of its frames.
    const info = url.includes("/video/upload/") ? url.replace("/upload/", "/upload/so_0,fl_getinfo/").replace(/\.\w+$/, ".jpg") : url.replace("/upload/", "/upload/fl_getinfo/");
    const response = await fetch(info, { cache: "force-cache", signal: AbortSignal.timeout(3000) });
    if (!response.ok) return {};
    const { input } = (await response.json()) as { input?: { width?: unknown; height?: unknown } };
    return typeof input?.width === "number" && typeof input.height === "number" && input.width > 0 && input.height > 0
      ? { width: input.width, height: input.height } : {};
  } catch {
    return {};
  }
}
