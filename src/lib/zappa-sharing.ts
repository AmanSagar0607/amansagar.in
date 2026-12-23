/** Public sharing URLs are intended to be visible to site visitors. Never use an API key here. */
export const defaultZappaSharingUrl = "https://www.zappa.in/api/public/insights?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NGMyMDIzZC05NWIxLTQ2ZWUtYTZkMi0zYzNlYmYxNjIzZWUiLCJvd25lciI6InVzZXJfM01LMTU2WTdIdlc2Tjh5U3R6NDFweHY3SHFzIiwic2lkIjoiMGY1ZTU4ZjItNjc0Ny00NzMxLWI1MjgtMTk5MmEwMmU4N2YxIiwiYXVkIjoiemFwcGEtaW5zaWdodHMifQ.xbqRubsNpqji-HdYLiaaPe-rKS8YI3ZCiAMbnQoebMw";

export function normalizeZappaSharingUrl(value: unknown): string {
  if (typeof value !== "string" || value.length > 4096) throw new Error("Enter a valid Zappa public sharing link.");
  if (!value.trim()) return "";
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error("Enter a valid Zappa public sharing link."); }
  if (url.protocol !== "https:" || !["zappa.in", "www.zappa.in"].includes(url.hostname) || url.port || url.username || url.password) {
    throw new Error("Use an HTTPS public sharing link from zappa.in.");
  }
  const tokens = url.searchParams.getAll("token");
  if (tokens.length !== 1 || !tokens[0].trim()) throw new Error("Paste the Zappa public insights link containing ?token=.");
  const canonical = new URL("https://www.zappa.in/api/public/insights");
  canonical.searchParams.set("token", tokens[0].trim());
  return canonical.toString();
}

export function zappaInsightsUrl(sharingUrl: string, days: number): string {
  const normalized = normalizeZappaSharingUrl(sharingUrl);
  if (!normalized) return "";
  const url = new URL(normalized);
  url.searchParams.set("days", String(days === 60 ? 90 : days));
  return url.toString();
}

export function zappaEmbedUrl(sharingUrl: string, days: number, theme: "light" | "dark" | "system"): string {
  const insights = zappaInsightsUrl(sharingUrl, days);
  if (!insights) return "";
  const url = new URL(insights);
  url.pathname = "/embed/insights";
  url.searchParams.set("theme", theme);
  url.searchParams.set("format", "card");
  return url.toString();
}
