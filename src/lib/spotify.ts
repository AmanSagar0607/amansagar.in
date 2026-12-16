import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { publicTrack, type Track } from "./current-activity";

export function spotifyConfig() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REDIRECT_URI: redirect,
    SPOTIFY_ENCRYPTION_KEY, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  const key = Buffer.from(SPOTIFY_ENCRYPTION_KEY ?? "", "base64");
  if (!id || !secret || !redirect || key.length !== 32 || !SUPABASE_URL || !SUPABASE_SECRET_KEY) return null;
  const uri = new URL(redirect);
  if (uri.pathname !== "/api/admin/spotify" || (uri.protocol !== "https:" && uri.hostname !== "127.0.0.1")) return null;
  const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return { id, secret, redirect, key, table: () => db.from("spotify_connection") };
}
type Config = NonNullable<ReturnType<typeof spotifyConfig>>;
type Tokens = { access: string; refresh: string; expires: number };

function seal(tokens: Tokens, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(tokens)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

function unseal(value: string, key: Buffer): Tokens {
  const bytes = Buffer.from(value, "base64");
  const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
  cipher.setAuthTag(bytes.subarray(12, 28));
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString());
}

async function exchange(config: Config, params: Record<string, string>) {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(7000),
    headers: { Authorization: "Basic " + Buffer.from(config.id + ":" + config.secret).toString("base64") },
    body: new URLSearchParams(params),
  });
  const result = await response.json();
  if (!response.ok || !result.access_token) {
    if (result.error === "invalid_grant") return null;
    throw new Error("Spotify authorization failed");
  }
  const refresh = result.refresh_token || params.refresh_token;
  if (!refresh) throw new Error("Missing refresh token");
  return { access: result.access_token, refresh, expires: Date.now() + result.expires_in * 1000 };
}

export async function connect(config: Config, code: string) {
  const tokens = await exchange(config, { code, grant_type: "authorization_code", redirect_uri: config.redirect });
  if (!tokens) throw new Error("Expired code");
  await config.table().upsert({ id: 1, credentials: seal(tokens, config.key), connected_at: new Date().toISOString() }).throwOnError();
}

async function playback(config: Config, credentials: string) {
  let tokens = unseal(credentials, config.key);
  if (tokens.expires < Date.now() + 60000) {
    const fresh = await exchange(config, { grant_type: "refresh_token", refresh_token: tokens.refresh });
    // A concurrent disconnect or reconnect must win over a slow refresh.
    if (!fresh) {
      await config.table().delete().eq("id", 1).eq("credentials", credentials).throwOnError();
      return null;
    }
    const { data } = await config.table().update({ credentials: seal(fresh, config.key) })
      .eq("id", 1).eq("credentials", credentials).select("id").maybeSingle().throwOnError();
    if (!data) return null;
    tokens = fresh;
  }
  const response = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers: { Authorization: "Bearer " + tokens.access }, cache: "no-store", signal: AbortSignal.timeout(6000),
  });
  if (response.status === 429) {
    retryAfter = Date.now() + Math.max(30, Number(response.headers.get("retry-after")) || 60) * 1000;
  }
  return response.status === 200 ? publicTrack(await response.json()) : null;
}

let retryAfter = 0;
let cached: { connection: string; until: number; result: Promise<Track | null> } | undefined;

export async function nowPlaying() {
  const config = spotifyConfig();
  if (!config || Date.now() < retryAfter) return null;
  const { data } = await config.table().select("credentials,connected_at").eq("id", 1).maybeSingle().throwOnError();
  if (!data) return null;
  if (!cached || cached.connection !== data.connected_at || cached.until <= Date.now()) {
    cached = { connection: data.connected_at, until: Date.now() + 20000, result: playback(config, data.credentials).catch(() => null) };
  }
  return cached.result;
}
