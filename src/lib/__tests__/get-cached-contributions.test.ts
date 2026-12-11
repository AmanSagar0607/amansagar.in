jest.mock("next/cache", () => ({
  unstable_cache: (callback: unknown) => callback,
}));

import { getCachedContributions } from "../get-cached-contributions";

describe("GitHub contribution year selection", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ contributions: [] }),
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  it("requests the previous and current calendar years and advances at New Year", async () => {
    jest.setSystemTime(new Date("2026-12-11T00:00:00Z"));
    await getCachedContributions("aman");
    expect(global.fetch).toHaveBeenLastCalledWith(
      expect.stringContaining("/v4/aman?y=2025&y=2026"),
    );

    jest.setSystemTime(new Date("2027-01-01T00:00:00Z"));
    await getCachedContributions("aman");
    expect(global.fetch).toHaveBeenLastCalledWith(
      expect.stringContaining("/v4/aman?y=2026&y=2027"),
    );
  });

  it("rejects API errors instead of caching them as activity", async () => {
    jest.mocked(global.fetch).mockResolvedValueOnce({ ok: false, status: 503 } as Response);
    await expect(getCachedContributions("aman")).rejects.toThrow("503");
  });
});
