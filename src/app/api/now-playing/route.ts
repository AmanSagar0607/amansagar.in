import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { nowPlaying } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const settings = await getPublicSiteSettings();
    if (settings.activity?.music === "live") return Response.json(await nowPlaying(), { headers });
  } catch {
    // Unavailable playback should never expose provider errors or credentials.
  }
  return Response.json(null, { headers });
}
