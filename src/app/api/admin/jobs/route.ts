import { NextRequest, NextResponse } from "next/server";
import { supabaseContentServiceFor } from "@/lib/admin/supabase-content-service";
import { listNotionJobs, updateNotionJobStatus } from "@/lib/admin/notion-jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function authorize(request: NextRequest) {
  const service = await supabaseContentServiceFor(request);
  await service.authorize();
}

export async function GET(request: NextRequest) {
  try {
    await authorize(request);
    return NextResponse.json(await listNotionJobs(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load jobs." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await authorize(request);
    const body = (await request.json()) as { pageId?: string; status?: string };
    if (!body.pageId || !body.status) return NextResponse.json({ error: "pageId and status are required." }, { status: 400 });
    await updateNotionJobStatus(body.pageId, body.status);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update the Notion job." }, { status: 500 });
  }
}
