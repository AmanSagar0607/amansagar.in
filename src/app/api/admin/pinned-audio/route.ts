import type { NextRequest } from "next/server";
import { supabaseContentServiceFor } from "@/lib/admin/supabase-content-service";
import { isPinnedAudioUrl } from "@/lib/current-activity";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin)
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    await (await supabaseContentServiceFor(request)).authorize();
  } catch {
    return Response.json({ error: "Sign in as an admin to upload audio." }, { status: 403 });
  }
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !/^[\w-]+$/.test(cloud) || !key || !secret)
    return Response.json({ error: "Media storage is not configured." }, { status: 503 });
  try {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || !file.size || file.size > 4 * 1024 * 1024)
      return Response.json({ error: "Choose an audio file up to 4 MiB." }, { status: 400 });
    const bytes = Buffer.from(await file.slice(0, 12).arrayBuffer());
    const audio = bytes.toString("ascii", 0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224) ||
      bytes.toString("ascii", 4, 8) === "ftyp" || bytes.toString("ascii", 0, 4) === "OggS" ||
      (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WAVE");
    if (!audio) return Response.json({ error: "Choose MP3, M4A, OGG or WAV audio." }, { status: 400 });
    const form = new FormData();
    form.set("file", file);
    form.set("folder", "Aman-Portfolio-Audio");
    form.set("overwrite", "false");
    form.set("allowed_formats", "mp3,m4a,ogg,wav");
    const result = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/video/upload`, {
      method: "POST", body: form, redirect: "error", signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Basic " + Buffer.from(key + ":" + secret).toString("base64") },
    });
    if (!result.ok) throw new Error("Storage rejected upload");
    const { secure_url: url } = await result.json();
    if (!isPinnedAudioUrl(url)) throw new Error("Invalid delivery URL");
    return Response.json({ url });
  } catch {
    return Response.json({ error: "Audio upload failed." }, { status: 502 });
  }
}
