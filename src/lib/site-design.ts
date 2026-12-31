export type SiteDesign = "classic" | "studio";

/** Studio is the default. "Classic" in Settings brings the previous design back at once; SITE_DESIGN overrides both locally. */
export function resolveSiteDesign(settings: { siteDesign?: SiteDesign }): SiteDesign {
  const preview = process.env.SITE_DESIGN;
  if (preview === "studio" || preview === "classic") return preview;
  return settings.siteDesign ?? "studio";
}
