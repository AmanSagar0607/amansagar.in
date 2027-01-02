import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { isStoryLive, replyLimits } from "@/lib/stories";
import { addReply, allow, publicReplies, readLikes, setLike } from "@/lib/story-activity";

const headers = { "Cache-Control": "private, no-store" };
/** A random number for this browser, so one visitor counts once. It holds nothing about them. */
const cookie = "story-visitor";
type Context = { params: Promise<{ id: string }> };

const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers });
const visitorOf = (request: NextRequest) => {
  const value = request.cookies.get(cookie)?.value;
  return value && /^[0-9a-f-]{36}$/.test(value) ? value : undefined;
};
const isOpen = async (id: string) => ((await getPublicSiteSettings()).stories ?? []).some((story) => story.id === id && isStoryLive(story));

export async function GET(request: NextRequest, { params }: Context) {
  const { id } = await params;
  try {
    if (!(await isOpen(id))) return fail("This story is no longer available.", 404);
    const [likes, replies] = await Promise.all([readLikes(id, visitorOf(request)), publicReplies(id)]);
    return NextResponse.json({ ...likes, replies }, { headers });
  } catch {
    return fail("Likes and replies are unavailable right now.", 503);
  }
}

export async function POST(request: NextRequest, { params }: Context) {
  const { id } = await params;
  if (request.headers.get("origin") !== request.nextUrl.origin) return fail("Same-origin request required.", 403);
  if (Number(request.headers.get("content-length")) > 4096) return fail("That is too long.", 413);
  const body = (await request.json().catch(() => null)) as { like?: unknown; text?: unknown; name?: unknown; website?: unknown } | null;
  if (!body) return fail("Invalid request.", 400);
  try {
    if (!(await isOpen(id))) return fail("This story is no longer available.", 404);
    const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (typeof body.like === "boolean") {
      if (!(await allow("like", address))) return fail("Try again in a little while.", 429);
      const visitor = visitorOf(request) ?? randomUUID();
      const response = NextResponse.json(await setLike(id, visitor, body.like), { headers });
      response.cookies.set(cookie, visitor, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/api/stories", maxAge: 60 * 60 * 24 * 365 });
      return response;
    }
    const clean = (value: unknown, limit: number) => (typeof value === "string" ? value.replace(/[\s\u0000-\u001f\u007f]+/g, " ").trim().slice(0, limit + 1) : "");
    const text = clean(body.text, replyLimits.text);
    const name = clean(body.name, replyLimits.name);
    if (!text || text.length > replyLimits.text || name.length > replyLimits.name) return fail(`Write up to ${replyLimits.text} characters.`, 400);
    // A hidden field that only automated senders fill in.
    if (body.website) return NextResponse.json({ sent: true }, { headers });
    if (!(await allow("reply", address))) return fail("You have sent several replies. Try again later.", 429);
    await addReply({ storyId: id, name, text });
    return NextResponse.json({ sent: true }, { status: 201, headers });
  } catch {
    return fail("Could not reach the server. Try again.", 503);
  }
}
