import type { SponsorAd } from "@/lib/sponsor-ad";

export type { SponsorAd } from "@/lib/sponsor-ad";

export const sponsorPages = {
  "/": "Home",
  "/about": "About",
  "/achievements": "Achievements",
  "/apps": "Apps",
  "/writing": "Writing",
  "/components": "Components",
  "/contact": "Contact",
  "/journey": "Journey",
  "/projects": "Projects",
  "/skills": "Skills",
  other: "Other public pages",
} as const;

export type SponsorPage = keyof typeof sponsorPages;
const normalizeSponsorPage = (page: string) => page === "/blog" ? "/writing" : page;
export type PlacedSponsorAd = SponsorAd & { enabled: boolean; pages?: "all" | SponsorPage[] };

export type SponsorSettings = {
  placement: "top-right" | "bottom-right";
  ads: PlacedSponsorAd[];
};

export function sponsorsForPage(ads: PlacedSponsorAd[], pathname: string) {
  if (/^\/(admin|api)(\/|$)/.test(pathname)) return [];
  const path = pathname.split("/")[1];
  const section = normalizeSponsorPage(path ? `/${path}` : "/");
  const page = Object.hasOwn(sponsorPages, section) ? section as SponsorPage : "other";
  return ads.filter((ad) => ad.enabled && (ad.pages === undefined || ad.pages === "all" || ad.pages.some(value => normalizeSponsorPage(value) === page)));
}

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

  const validatedAds = ads.map((value: unknown): PlacedSponsorAd => {
    if (!value || typeof value !== "object") throw new Error("Invalid sponsor ad.");
    const ad = value as Record<string, unknown>;
    if (typeof ad.id !== "string" || !/^[a-z0-9-]{1,80}$/.test(ad.id) ||
        typeof ad.enabled !== "boolean" ||
        typeof ad.name !== "string" || !ad.name.trim() || ad.name.length > 60 ||
        typeof ad.description !== "string" || !ad.description.trim() || ad.description.length > 180)
      throw new Error("Each sponsor needs a name and short description.");
    const pages = ad.pages;
    if (pages !== undefined && pages !== "all" &&
        (!Array.isArray(pages) || pages.length > Object.keys(sponsorPages).length ||
          pages.some((page) => typeof page !== "string" || !Object.hasOwn(sponsorPages, normalizeSponsorPage(page)))))
      throw new Error("Invalid sponsor pages.");

    return {
      id: ad.id,
      name: ad.name.trim(),
      description: ad.description.trim(),
      href: sponsorUrl(ad.href, "link"),
      logoUrl: sponsorUrl(ad.logoUrl, "logo URL", true),
      enabled: ad.enabled,
      ...(pages === undefined ? {} : { pages: pages === "all" ? pages : [...new Set((pages as string[]).map(normalizeSponsorPage) as SponsorPage[])] }),
    };
  });

  if (new Set(validatedAds.map((ad) => ad.id)).size !== validatedAds.length)
    throw new Error("Sponsor identifiers must be unique.");
  return { placement, ads: validatedAds };
}
