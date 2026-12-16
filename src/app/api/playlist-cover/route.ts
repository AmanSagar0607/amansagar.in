import { getPublicSiteSettings } from "@/lib/public-site-settings";

export async function GET() {
  try {
    const { activity } = await getPublicSiteSettings();
    const playlistUrl = activity?.playlistUrl;
    if (!playlistUrl || !/^https:\/\/open\.spotify\.com\/playlist\/[A-Za-z0-9]+$/.test(playlistUrl))
      return Response.json(null);
    const endpoint = new URL("https://open.spotify.com/oembed");
    endpoint.searchParams.set("url", playlistUrl);
    const response = await fetch(endpoint, { next: { revalidate: 300 }, signal: AbortSignal.timeout(3500) });
    if (!response.ok) return Response.json(null);
    const { title, thumbnail_url: artwork } = await response.json();
    return Response.json({
      url: playlistUrl,
      title: typeof title === "string" ? title : undefined,
      artwork: typeof artwork === "string" && /^https:\/\/[a-z0-9.-]+\.scdn\.co\//i.test(artwork) ? artwork : undefined,
    });
  } catch {
    return Response.json(null);
  }
}
