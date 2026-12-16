import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { nowPlaying } from "@/lib/spotify";
import { appleNowPlaying } from "@/lib/listenbrainz";
import { defaultActivity } from "@/lib/current-activity";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const settings = await getPublicSiteSettings();
    const music = (settings.activity ?? defaultActivity).music;
    if (music === "apple-live") return Response.json(await appleNowPlaying(), { headers });
    if (music === "live") return Response.json(await nowPlaying(), { headers });
  } catch {
    // Unavailable playback should never expose provider errors or credentials.
  }
  return Response.json(null, { headers });
}
