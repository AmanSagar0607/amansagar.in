/** The most that storage accepts for one video. */
export const maxVideoBytes = 100 * 1024 * 1024;

export async function directMediaUpload(file: File, kind: "image" | "audio" | "video", destination = "main") {
  const limit = kind === "image" ? 50 : 100;
  if (!file.size || file.size > limit * 1024 * 1024) throw new Error("Choose a file up to " + limit + " MiB.");
  const ticket = await fetch("/api/admin/media-upload", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, destination, size: file.size }),
  });
  const signed = await ticket.json();
  if (!ticket.ok) throw new Error(signed.error || "Could not start upload.");
  // Each chunk goes directly to storage, bypassing the application request limit.
  const chunkSize = 6 * 1024 * 1024;
  const uploadId = crypto.randomUUID();
  let result;
  for (let start = 0; start < file.size; start += chunkSize) {
    const end = Math.min(start + chunkSize, file.size);
    const body = new FormData();
    for (const [key, value] of Object.entries(signed.params)) body.set(key, String(value));
    body.set("file", file.slice(start, end), file.name);
    const response = await fetch(signed.url, {
      method: "POST", body,
      headers: { "X-Unique-Upload-Id": uploadId, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` },
    });
    result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || "Storage upload failed.");
  }
  if (!result?.secure_url || !result.public_id) throw new Error("Storage did not finish the upload.");
  return result;
}
