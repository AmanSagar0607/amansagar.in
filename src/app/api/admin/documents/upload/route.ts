import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { supabaseContentServiceFor } from "@/lib/admin/supabase-content-service";
import { createR2DocumentStore } from "@/lib/admin/r2-document-store";
import { DocumentRepository } from "@/lib/admin/document-repository";

export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.headers.get("origin") !== request.nextUrl.origin) return Response.json({}, { status: 403, headers });
  let content;
  try {
    content = await supabaseContentServiceFor(request);
    await content.authorize();
  } catch {
    return Response.json({ error: "Admin access required." }, { status: 403, headers });
  }
  try {
    const { id, size, name } = await request.json();
    const store = createR2DocumentStore(() => content.authorize());
    if (!id) return Response.json(await store.prepareUpload(size), { headers });
    const object = await store.inspectUpload(id);
    const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
    const repo = new DocumentRepository(client, () => content.authorize());
    const existing = await repo.find(id);
    if (!existing) await repo.create({ id, storageKey: object.key, byteSize: object.bytes, originalFilename: name });
    const document = await repo.find(id);
    if (!document) throw new Error();
    const { storageKey: _key, ...publicMetadata } = document;
    void _key;
    return Response.json({ document: publicMetadata }, { headers });
  } catch {
    return Response.json({ error: "Unable to complete PDF upload. Check storage configuration and file type." }, { status: 422, headers });
  }
}
