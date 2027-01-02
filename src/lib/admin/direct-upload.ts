import { shrinkImage } from "./shrink-image";

/** The most that storage accepts for one video. */
export const maxVideoBytes = 100 * 1024 * 1024;

/** Phones record MOV, which storage does not take, so those are converted on the way. */
export const needsConversion = (file: File) =>
  file.size > maxVideoBytes || !["video/mp4", "video/webm"].includes(file.type);
/** Above this, a smaller copy saves more time than it takes to make. */
export const isHeavyVideo = (file: File) => file.size > 25 * 1024 * 1024;
export const isVideoFile = (file: File) => file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v|mkv)$/i.test(file.name);

const CHUNK = 6 * 1024 * 1024;
const ATTEMPTS = 5;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Resolves when the device is back online, or after a while, so the next attempt can report the problem. */
function connection() {
  if (navigator.onLine !== false) return Promise.resolve();
  return Promise.race([new Promise((done) => window.addEventListener("online", done, { once: true })), pause(60_000)]);
}

type Reply = { ok: boolean; status: number; json: () => Promise<unknown> };

/** Like fetch, but it reports how much has been sent. */
function post(url: string, body: FormData, headers: Record<string, string>, onSent: (bytes: number) => void): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const call = new XMLHttpRequest();
    call.open("POST", url);
    call.timeout = 180_000;
    for (const [name, value] of Object.entries(headers)) call.setRequestHeader(name, value);
    call.upload.onprogress = (event) => onSent(event.loaded);
    call.onload = () => resolve({ ok: call.status >= 200 && call.status < 300, status: call.status, json: async () => JSON.parse(call.responseText) });
    call.onerror = call.ontimeout = call.onabort = () => reject(new Error("No answer"));
    call.send(body);
  });
}

/** Phone connections drop, so a request that gets no answer is sent again a few times. */
async function persist(send: () => Promise<Reply>): Promise<Reply> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await send();
      const busy = response.status >= 500 || response.status === 429;
      if (!busy || attempt === ATTEMPTS) return response;
    } catch {
      if (attempt === ATTEMPTS)
        throw new Error("The connection dropped and could not be restored. Keep this page open on a steady Wi-Fi or mobile signal, then try again.");
    }
    await pause(800 * 2 ** (attempt - 1));
    await connection();
  }
}

const answer = async (response: Reply) => (await response.json().catch(() => ({}))) as Record<string, unknown>;

/** Stops a phone from sleeping, which would cut the upload off. */
async function stayAwake() {
  try {
    const lock = await navigator.wakeLock.request("screen");
    return () => void lock.release().catch(() => {});
  } catch {
    return () => {};
  }
}

type Uploaded = {
  asset_id: string; public_id: string; secure_url: string; display_name?: string; format: string; bytes: number;
  width?: number; height?: number; created_at: string;
};

export async function directMediaUpload(original: File, kind: "image" | "audio" | "video", destination = "main", onProgress?: (part: number) => void): Promise<Uploaded> {
  const file = kind === "image" ? await shrinkImage(original) : original;
  const limit = kind === "image" ? 50 : 100;
  if (!file.size || file.size > limit * 1024 * 1024) throw new Error("Choose a file up to " + limit + " MB.");
  // A resent chunk starts again from zero, so only ever move the bar forward.
  let furthest = 0;
  const report = (bytes: number) => {
    furthest = Math.max(furthest, Math.min(1, bytes / file.size));
    onProgress?.(furthest);
  };
  const sleep = await stayAwake();
  try {
    const ticket = await persist(() => fetch("/api/admin/media-upload", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, destination, size: file.size }),
      signal: AbortSignal.timeout(30_000),
    }));
    const signed = await answer(ticket) as { error?: string; url: string; params: Record<string, unknown> };
    if (!ticket.ok) throw new Error(signed.error || (ticket.status === 403 ? "Your admin session has ended. Sign in again, then retry." : "Could not start upload."));

    // Each chunk goes directly to storage, bypassing the application request limit.
    const uploadId = crypto.randomUUID();
    let result: Record<string, unknown> = {};
    for (let start = 0; start < file.size; start += CHUNK) {
      const end = Math.min(start + CHUNK, file.size);
      // Read first: a phone may hand over a file that is still in the cloud, and fetch reports that only as a network error.
      const bytes = await file.slice(start, end).arrayBuffer().catch(() => {
        throw new Error("Your device could not read this file. If it is in iCloud or Google Photos, download it to the device first.");
      });
      const response = await persist(() => {
        const body = new FormData();
        for (const [key, value] of Object.entries(signed.params)) body.set(key, String(value));
        body.set("file", new Blob([bytes], { type: file.type }), file.name);
        return post(signed.url, body, { "X-Unique-Upload-Id": uploadId, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` },
          (sent) => report(Math.min(end, start + sent)));
      });
      result = await answer(response);
      if (!response.ok) throw new Error((result.error as { message?: string } | undefined)?.message || `Storage refused the upload (${response.status}).`);
      report(end);
    }
    if (!result.secure_url || !result.public_id) throw new Error("Storage did not finish the upload.");
    return result as Uploaded;
  } finally {
    sleep();
  }
}
