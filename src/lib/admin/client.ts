import { directMediaUpload } from "./direct-upload";
﻿import type { InitialContentSnapshot } from "./content-types";
import type { ContentKind } from "./revalidation";
import type { MediaAsset, MediaPage } from "./media-service";
import type { PhotoGallery } from "@/lib/photo-gallery";

export class AdminClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "AdminClientError";
  }
}
async function parse(response: Response): Promise<Record<string, unknown>> {
  let input: unknown;
  try {
    input = await response.json();
  } catch {
    throw new AdminClientError(
      "The server returned an invalid response.",
      response.status,
    );
  }
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new AdminClientError(
      "The server returned an invalid response.",
      response.status,
    );
  const value = input as Record<string, unknown>;
  if (!response.ok)
    throw new AdminClientError(
      typeof value.error === "string" ? value.error : "The request failed.",
      response.status,
    );
  return value;
}
async function call(
  url: string,
  init: RequestInit = {},
): Promise<Record<string, unknown>> {
  return parse(
    await fetch(url, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
    }),
  );
}
export async function loadContent(): Promise<InitialContentSnapshot> {
  const data = await call("/api/admin/content");
  const snapshot = data.snapshot;
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot))
    throw new AdminClientError("The server returned invalid content.", 502);
  return snapshot as InitialContentSnapshot;
}
export async function savePhotoGallery(gallery: PhotoGallery) {
  const data = await call("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "photo-gallery", record: gallery }),
  });
  return { gallery: data.result as PhotoGallery, revalidated: data.revalidated === true };
}
export async function saveContent<T>(
  kind: ContentKind,
  record: T,
  previousId?: string,
): Promise<{ record: T; revalidated: boolean }> {
  const data = await call("/api/admin/content", {
    method: previousId === undefined ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind,
      record,
      ...(previousId === undefined ? {} : { previousId }),
    }),
  });
  if (
    !data.result ||
    typeof data.result !== "object" ||
    Array.isArray(data.result)
  )
    throw new AdminClientError("The server returned invalid content.", 502);
  return { record: data.result as T, revalidated: data.revalidated === true };
}
export async function deleteContent(
  kind: ContentKind,
  id: string,
): Promise<{ revalidated: boolean }> {
  const data = await call("/api/admin/content", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, id }),
  });
  return { revalidated: data.revalidated === true };
}
export async function reorderProjects(
  order: string[],
): Promise<{ revalidated: boolean }> {
  const data = await call("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "project-order", order }),
  });
  return { revalidated: data.revalidated === true };
}
export async function listMedia(cursor?: string, kind: "image" | "video" = "image"): Promise<MediaPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const data = await call(`/api/admin/media${query}${kind === "video" ? (cursor ? "&" : "?") + "kind=video" : ""}`);
  if (!Array.isArray(data.assets))
    throw new AdminClientError("The server returned invalid media.", 502);
  return {
    assets: data.assets as MediaAsset[],
    nextCursor:
      typeof data.nextCursor === "string" ? data.nextCursor : undefined,
  };
}
export async function uploadMedia(file: File, destination?: string, kind: "image" | "video" = "image", onProgress?: (part: number) => void): Promise<MediaAsset> {
  const result = await directMediaUpload(file, kind, destination, onProgress);
  return { id: result.asset_id, publicId: result.public_id, url: result.secure_url,
    displayName: result.display_name, format: result.format, bytes: result.bytes,
    width: result.width, height: result.height, createdAt: result.created_at };
}

export async function renameMedia(
  id: string,
  name: string,
): Promise<MediaAsset> {
  const data = await call("/api/admin/media", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, name }),
  });
  if (!data.asset || typeof data.asset !== "object")
    throw new AdminClientError("The server returned invalid media.", 502);
  return data.asset as MediaAsset;
}

export async function deleteMedia(id: string): Promise<void> {
  await call("/api/admin/media", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
}

export type AdminDocument = {
  id: string;
  originalFilename: string;
  byteSize: number;
  createdAt: string;
};
export async function listDocuments(): Promise<AdminDocument[]> {
  const data = await call("/api/admin/documents");
  if (!Array.isArray(data.documents))
    throw new AdminClientError("The server returned invalid documents.", 502);
  return data.documents as AdminDocument[];
}
export async function uploadDocument(file: File): Promise<AdminDocument> {
  if (file.type !== "application/pdf" || file.size > 100 * 1024 * 1024) throw new Error("Choose a PDF up to 100 MiB.");
  const ticket = await call("/api/admin/documents/upload", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ size: file.size }),
  });
  const response = await fetch(String(ticket.url), { method: "PUT", body: file,
    headers: { "Content-Type": "application/pdf", "Content-Disposition": "attachment" } });
  if (!response.ok) throw new Error("Storage upload failed.");
  const data = await call("/api/admin/documents/upload", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: ticket.id, name: file.name }),
  });
  if (!data.document || typeof data.document !== "object")
    throw new AdminClientError(
      "The server returned invalid document metadata.",
      502,
    );
  return data.document as AdminDocument;
}
export async function renameDocument(id: string, name: string): Promise<void> {
  await call("/api/admin/documents", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, name }),
  });
}
export async function deleteDocument(id: string): Promise<void> {
  await call("/api/admin/documents", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
}
export async function previewDocument(id: string): Promise<string> {
  return `/api/admin/documents/${encodeURIComponent(id)}/preview`;
}

/** These endpoints must be mounted with a real identity provider before use. */
export async function signIn(email: string, password: string): Promise<void> {
  const data = await call("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (data.success !== true)
    throw new AdminClientError("The server returned an invalid response.", 502);
}

export async function signOut(): Promise<void> {
  const data = await call("/api/admin/logout", { method: "POST" });
  if (data.success !== true)
    throw new AdminClientError("The server returned an invalid response.", 502);
}
