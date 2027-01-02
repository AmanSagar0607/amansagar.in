import "server-only";

/** Reads an image's pixel size from Cloudinary, for photos saved before sizes were stored. An uploaded file never changes. */
export async function getMediaSize(url: string): Promise<{ width?: number; height?: number }> {
  if (!url.startsWith("https://res.cloudinary.com/")) return {};
  try {
    const response = await fetch(url.replace("/upload/", "/upload/fl_getinfo/"), { cache: "force-cache", signal: AbortSignal.timeout(3000) });
    if (!response.ok) return {};
    const { input } = (await response.json()) as { input?: { width?: unknown; height?: unknown } };
    return typeof input?.width === "number" && typeof input.height === "number" && input.width > 0 && input.height > 0
      ? { width: input.width, height: input.height } : {};
  } catch {
    return {};
  }
}
