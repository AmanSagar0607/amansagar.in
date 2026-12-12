export type SponsorAd = {
  id: string;
  name: string;
  href: string;
  logoUrl: string;
  description: string;
};

export type SponsorSettings = {
  placement: "top-right" | "bottom-right";
  ads: (SponsorAd & { enabled: boolean })[];
};

export const maxSponsorAds = 10;
export const defaultSponsorSettings: SponsorSettings = {
  placement: "bottom-right",
  ads: [],
};

function sponsorUrl(value: unknown, field: string, optional = false) {
  if (typeof value !== "string" || value.length > 2048)
    throw new Error("Invalid sponsor " + field + ".");
  const url = value.trim();
  if (optional && !url) return "";
  if (/^\/(?![\/\\])[^\\\u0000-\u001f\u007f]*$/.test(url)) return url;
  const parsed = URL.canParse(url) ? new URL(url) : null;
  if (parsed?.protocol !== "https:" || parsed.username || parsed.password)
    throw new Error("Sponsor " + field + " must be a site path or HTTPS URL.");
  return parsed.href;
}

export function validateSponsorSettings(input: unknown): SponsorSettings {
  if (input === undefined) return { ...defaultSponsorSettings, ads: [] };
  if (!input || typeof input !== "object") throw new Error("Invalid sponsor settings.");
  const { placement, ads } = input as Record<string, unknown>;
  if (placement !== "top-right" && placement !== "bottom-right")
    throw new Error("Invalid sponsor placement.");
  if (!Array.isArray(ads) || ads.length > maxSponsorAds)
    throw new Error("Add at most " + maxSponsorAds + " sponsor ads.");

  const validatedAds = ads.map((value: unknown) => {
    if (!value || typeof value !== "object") throw new Error("Invalid sponsor ad.");
    const ad = value as Record<string, unknown>;
    if (typeof ad.id !== "string" || !/^[a-z0-9-]{1,80}$/.test(ad.id) ||
        typeof ad.enabled !== "boolean" ||
        typeof ad.name !== "string" || !ad.name.trim() || ad.name.length > 60 ||
        typeof ad.description !== "string" || !ad.description.trim() || ad.description.length > 180)
      throw new Error("Each sponsor needs a name and short description.");

    return {
      id: ad.id,
      name: ad.name.trim(),
      description: ad.description.trim(),
      href: sponsorUrl(ad.href, "link"),
      logoUrl: sponsorUrl(ad.logoUrl, "logo URL", true),
      enabled: ad.enabled,
    };
  });

  if (new Set(validatedAds.map((ad) => ad.id)).size !== validatedAds.length)
    throw new Error("Sponsor identifiers must be unique.");
  return { placement, ads: validatedAds };
}
