import { createHash, randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { supabaseContentServiceFor } from "@/lib/admin/supabase-content-service";

export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.headers.get("origin") !== request.nextUrl.origin) return Response.json({}, { status: 403, headers });
  try {
    await (await supabaseContentServiceFor(request)).authorize();
  } catch {
    return Response.json({ error: "Admin access required." }, { status: 403, headers });
  }
  try {
    const { kind, destination = "main", size } = await request.json();
    if (!["image", "audio", "video"].includes(kind) || !Number.isSafeInteger(size) || size < 1 ||
      size > (kind === "image" ? 50 : 100) * 1024 * 1024 ||
      !/^(main|personal(?:\/[a-z0-9-]{1,60})?)$/.test(destination))
      return Response.json({ error: "Choose an image up to 50 MiB, or audio or video up to 100 MiB." }, { status: 400, headers });
    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
    if (!cloud || !/^[\w-]+$/.test(cloud) || !key || !secret) throw new Error();
    const params: Record<string, string> = {
      allowed_formats: kind === "image" ? "jpg,jpeg,png,webp,gif,avif" : kind === "video" ? "mp4,webm" : "mp3,m4a,ogg,wav",
      folder: kind === "audio" ? "Aman-Portfolio-Audio" : kind === "video" ? "Aman-Portfolio-Video" : "Aman-Portfolio" + (destination === "main" ? "" : "/" + destination),
      overwrite: "false", public_id: randomUUID(), timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const canonical = Object.keys(params).sort().map(name => name + "=" + params[name]).join("&");
    return Response.json({
      url: `https://api.cloudinary.com/v1_1/${cloud}/${kind === "image" ? "image" : "video"}/upload`,
      params: { ...params, api_key: key, signature: createHash("sha256").update(canonical + secret).digest("hex") },
    }, { headers });
  } catch {
    return Response.json({ error: "Unable to prepare storage upload." }, { status: 503, headers });
  }
}
