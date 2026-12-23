import { defaultSiteSettings, validateSiteSettings } from "../admin/site-settings";
import { normalizeZappaSharingUrl, zappaInsightsUrl, zappaEmbedUrl } from "../zappa-sharing";

describe("Zappa analytics sharing settings", () => {
  const link = "https://zappa.in/api/public/insights?token=public-share&days=7&utm_source=copy";

  it("saves the selected card and derives the official embed using the existing share token", () => {
    const settings = validateSiteSettings({ ...defaultSiteSettings, zappaAnalyticsSharingUrl: link, zappaAnalyticsCardStyle: "embed" });
    expect(settings.zappaAnalyticsCardStyle).toBe("embed");
    const embed = new URL(zappaEmbedUrl(settings.zappaAnalyticsSharingUrl!, 30, "dark"));
    expect(embed.origin + embed.pathname).toBe("https://www.zappa.in/embed/insights");
    expect(Object.fromEntries(embed.searchParams)).toEqual({ token: "public-share", days: "30", theme: "dark", format: "card" });
  });

  it("rejects unsupported card choices", () => {
    expect(() => validateSiteSettings({ ...defaultSiteSettings, zappaAnalyticsCardStyle: "arbitrary" })).toThrow(/Choose custom/);
  });

  it("preserves the configured link through settings validation and uses the selected period", () => {
    const settings = validateSiteSettings({ ...defaultSiteSettings, zappaAnalyticsSharingUrl: link });
    const endpoint = new URL(zappaInsightsUrl(settings.zappaAnalyticsSharingUrl!, 30));
    expect(endpoint.origin + endpoint.pathname).toBe("https://www.zappa.in/api/public/insights");
    expect(endpoint.searchParams.get("token")).toBe("public-share");
    expect(endpoint.searchParams.get("days")).toBe("30");
    expect(endpoint.searchParams.has("utm_source")).toBe(false);
  });

  it("keeps an explicitly cleared setting disconnected rather than restoring the old link", () => {
    const settings = validateSiteSettings({ ...defaultSiteSettings, zappaAnalyticsSharingUrl: "  " });
    expect(settings.zappaAnalyticsSharingUrl).toBe("");
    expect(zappaInsightsUrl(settings.zappaAnalyticsSharingUrl!, 30)).toBe("");
  });

  it.each([
    "https://zappa.in.evil.example/api/public/insights?token=share",
    "http://zappa.in/api/public/insights?token=share",
    "https://user:password@zappa.in/api/public/insights?token=share",
    "https://zappa.in/dashboard",
    "https://zappa.in/api/public/insights?token=one&token=two",
  ])("rejects a non-public or invalid sharing URL: %s", (value) => {
    expect(() => normalizeZappaSharingUrl(value)).toThrow();
    expect(() => validateSiteSettings({ ...defaultSiteSettings, zappaAnalyticsSharingUrl: value })).toThrow();
  });
});
