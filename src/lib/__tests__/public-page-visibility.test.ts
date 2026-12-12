import { isPublicLinkVisible } from "@/lib/public-page-visibility";
import { SITE_URL } from "@/lib/site-url";

jest.mock("server-only", () => ({}), { virtual: true });
jest.mock("@/lib/public-site-settings", () => ({
  getPublicSiteSettings: jest.fn(),
}));

it.each([
  "/journey",
  "/journey/activity/example#notes",
  "https://www.amansagar.in/journey/learning?view=all",
  "https://amansagar.in/journey",
  "../journey",
])("hides and restores the internal Journey link %s", (href) => {
  const articleUrl = `${SITE_URL}/blog/example`;
  expect(isPublicLinkVisible(href, ["/journey"], articleUrl)).toBe(false);
  expect(isPublicLinkVisible(href, [], articleUrl)).toBe(true);
});

it.each(["/journey-notes", "/achievements", "https://example.com/journey", "#notes"])(
  "keeps the unrelated link %s visible",
  (href) => {
    expect(isPublicLinkVisible(href, ["/journey"], `${SITE_URL}/blog/example`)).toBe(true);
  },
);
