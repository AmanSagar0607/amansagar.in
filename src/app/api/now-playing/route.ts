import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { nowPlaying } from "@/lib/spotify";
import { appleNowPlaying, enrichAppleTrack } from "@/lib/listenbrainz";
import { defaultActivity } from "@/lib/current-activity";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const settings = await getPublicSiteSettings();
    const music = (settings.activity ?? defaultActivity).music;
    if (music === "apple-live") {
      const track = await appleNowPlaying();
      const details = new URL(request.url).searchParams.get("details") === "1";
      return Response.json(track && details ? await enrichAppleTrack(track) : track, { headers });
    }
    if (music === "live") return Response.json(await nowPlaying(), { headers });
  } catch {
    // Unavailable playback should never expose provider errors or credentials.
  }
  return Response.json(null, { headers });
}
