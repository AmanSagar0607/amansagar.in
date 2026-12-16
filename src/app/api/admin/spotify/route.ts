import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabaseContentServiceFor } from "@/lib/admin/supabase-content-service";
import { connect, spotifyConfig } from "@/lib/spotify";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
const cookie = "spotify_oauth_state";

async function handle(request: NextRequest) {
  try {
    await (await supabaseContentServiceFor(request)).readAdmin();
  } catch {
    return NextResponse.json({ error: "Sign in to the admin panel." }, { status: 403, headers });
  }
  try {
    const config = spotifyConfig();
    if (!config) return NextResponse.json({ status: "Setup required" }, { headers });
    const origin = new URL(config.redirect).origin;
    if (request.method !== "GET") {
      if (request.headers.get("origin") !== origin) return new NextResponse(null, { status: 403 });
      if (request.method === "DELETE") {
        await config.table().delete().eq("id", 1).throwOnError();
        return NextResponse.json({ status: "Disconnected" }, { headers });
      }
      const state = randomBytes(32).toString("hex");
      const query = new URLSearchParams({ response_type: "code", scope: "user-read-currently-playing",
        client_id: config.id, redirect_uri: config.redirect, state, show_dialog: "true" });
      const response = NextResponse.json({ url: "https://accounts.spotify.com/authorize?" + query }, { headers });
      response.cookies.set(cookie, state, { path: "/api/admin/spotify", maxAge: 600, httpOnly: true,
        sameSite: "lax", secure: origin.startsWith("https:") });
      return response;
    }
    const params = request.nextUrl.searchParams;
    if (params.size) {
      const state = params.get("state");
      if (!state || state !== request.cookies.get(cookie)?.value) return new NextResponse("Invalid connection request", { status: 400, headers });
      const code = params.get("code");
      if (code) await connect(config, code);
      const response = NextResponse.redirect(origin + "/admin/settings?spotify=" + (code ? "connected" : "cancelled"), { headers });
      response.cookies.set(cookie, "", { path: "/api/admin/spotify", maxAge: 0 });
      return response;
    }
    const { data } = await config.table().select("id").eq("id", 1).maybeSingle().throwOnError();
    return NextResponse.json({ status: data ? "Connected" : "Disconnected" }, { headers });
  } catch {
    return NextResponse.json({ error: "Check Spotify configuration and database setup." }, { status: 503, headers });
  }
}

export { handle as GET, handle as POST, handle as DELETE };
