jest.mock("server-only", () => ({}), { virtual: true });
import { createInitialContentSnapshot } from "../initial-snapshot";
import { createPublicContentAdapter } from "../public-adapter";

test("site-wide date uses the most recent content or successful save timestamp", async () => {
  const snapshot = await createInitialContentSnapshot();
  snapshot.posts[0].updatedAt = "2026-12-03T10:00:00Z";
  snapshot.siteUpdatedAt = "2026-12-04T10:00:00Z";
  const adapter = createPublicContentAdapter(async () => snapshot);
  expect(await adapter.lastUpdatedAt()).toBe("2026-12-04T10:00:00Z");
  delete snapshot.siteUpdatedAt;
  expect(await adapter.lastUpdatedAt()).toBe("2026-12-03T10:00:00Z");
});
