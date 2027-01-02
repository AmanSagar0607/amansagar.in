import { NextResponse, type NextRequest } from "next/server";
import { supabaseContentServiceFor } from "@/lib/admin/supabase-content-service";
import { deleteReply, listReplies, showReply } from "@/lib/story-activity";

const headers = { "Cache-Control": "private, no-store" };

async function handle(request: NextRequest) {
  if (request.method !== "GET" && request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Same-origin request required." }, { status: 403, headers });
  try {
    await (await supabaseContentServiceFor(request)).authorize();
  } catch {
    return NextResponse.json({ error: "Admin access required." }, { status: 403, headers });
  }
  try {
    if (request.method !== "GET") {
      const { id, shown } = (await request.json()) as { id?: unknown; shown?: unknown };
      if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ error: "Invalid reply." }, { status: 400, headers });
      if (request.method === "DELETE") await deleteReply(id);
      else await showReply(id, shown === true);
    }
    return NextResponse.json({ replies: await listReplies() }, { headers });
  } catch {
    return NextResponse.json({ error: "Replies are unavailable right now." }, { status: 503, headers });
  }
}
export { handle as GET, handle as PATCH, handle as DELETE };
