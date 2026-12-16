import { GET } from "./route";
import { getPublicPosts } from "@/lib/public-posts";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

jest.mock("@/lib/public-posts", () => ({ getPublicPosts: jest.fn() }));
jest.mock("@/lib/public-page-visibility", () => ({ isPublicPageVisible: jest.fn() }));

it("reads the current published posts and escapes RSS text", async () => {
  jest.mocked(isPublicPageVisible).mockResolvedValue(true);
  const post = {
    slug: "example",
    content: "",
    frontmatter: { title: "Tools & <Models>", description: "A new post", date: "2026-12-13" },
  };
  jest.mocked(getPublicPosts).mockResolvedValueOnce([]).mockResolvedValueOnce([post]);

  expect(await (await GET()).text()).not.toContain("/writing/example");
  const response = await GET();
  expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
  expect(response.headers.get("cache-control")).toBe("no-store");
  const xml = await response.text();
  expect(xml).toContain("<title>Tools &amp; &lt;Models&gt;</title>");
  expect(xml).toContain("<guid isPermaLink=\"true\">https://www.amansagar.in/writing/example</guid>");
  expect(xml).toContain("<pubDate>Sun, 13 Dec 2026 00:00:00 GMT</pubDate>");
});

it("returns 404 while the public blog is hidden", async () => {
  jest.mocked(isPublicPageVisible).mockResolvedValue(false);
  expect((await GET()).status).toBe(404);
});
