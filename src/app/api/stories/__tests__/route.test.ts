import { NextRequest } from "next/server";
import * as activity from "@/lib/story-activity";
import { GET, POST } from "../[id]/route";

jest.mock("@/lib/story-activity", () => ({ addReply: jest.fn(), allow: jest.fn(async () => true), publicReplies: jest.fn(async () => []), readLikes: jest.fn(async () => ({ likes: 2, liked: false })), setLike: jest.fn(async (_id, _visitor, on) => ({ likes: on ? 3 : 2, liked: on })) }));
jest.mock("@/lib/public-site-settings", () => ({ getPublicSiteSettings: async () => ({ stories: [{ id: "live", visible: true }, { id: "hidden", visible: false }] }) }));

const site = "https://www.amansagar.in";
const context = (id: string) => ({ params: Promise.resolve({ id }) });
const post = (body: object, headers: Record<string, string> = {}) => new NextRequest(`${site}/api/stories/live`, { method: "POST", body: JSON.stringify(body), headers: { origin: site, ...headers } });
beforeEach(() => jest.clearAllMocks());

it("answers only for stories visitors can see", async () => {
  expect((await GET(new NextRequest(`${site}/api/stories/live`), context("live"))).status).toBe(200);
  expect((await GET(new NextRequest(`${site}/api/stories/hidden`), context("hidden"))).status).toBe(404);
});

it("counts one like for each browser", async () => {
  const first = await POST(post({ like: true }), context("live"));
  expect(await first.json()).toEqual({ likes: 3, liked: true });
  const id = first.cookies.get("story-visitor")!.value;
  await POST(post({ like: false }, { cookie: `story-visitor=${id}` }), context("live"));
  expect(jest.mocked(activity.setLike).mock.calls.map(([, visitor]) => visitor)).toEqual([id, id]);
});

it("stores a tidy reply and turns away bad ones", async () => {
  expect((await POST(post({ text: " Hello\n there " }), context("live"))).status).toBe(201);
  expect(activity.addReply).toHaveBeenCalledWith({ storyId: "live", name: "", text: "Hello there" });
  expect((await POST(post({ text: "  " }), context("live"))).status).toBe(400);
  expect((await POST(post({ text: "x".repeat(281) }), context("live"))).status).toBe(400);
  expect((await POST(post({ text: "spam", website: "https://spam.example" }), context("live"))).status).toBe(200);
  expect((await POST(post({ text: "hi" }, { origin: "https://evil.example" }), context("live"))).status).toBe(403);
  jest.mocked(activity.allow).mockResolvedValueOnce(false);
  expect((await POST(post({ text: "again" }), context("live"))).status).toBe(429);
  expect(activity.addReply).toHaveBeenCalledTimes(1);
});
