import "server-only";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { SITE_URL } from "@/lib/site-url";

/** Matches a hidden section route and all of its detail URLs. */
export function isPagePathVisible(path: string, hiddenPages: string[] = []) {
  const writingPath = (value: string) => value.replace(/^\/blog(?=\/|$)/, "/writing");
  const normalized = writingPath(path.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/");
  return !hiddenPages.map(writingPath).some((hidden) =>
    hidden === "/"
      ? normalized === "/"
      : normalized === hidden || normalized.startsWith(`${hidden}/`),
  );
}

export async function isPublicPageVisible(path: string) {
  const settings = await getPublicSiteSettings();
  return isPagePathVisible(path, settings.hiddenPages);
}

/** Resolve internal links while leaving links to other sites visible. */
export function isPublicLinkVisible(
  href: string,
  hiddenPages: string[],
  baseUrl = SITE_URL,
) {
  try {
    const target = new URL(href, baseUrl);
    const isSiteLink = target.origin === SITE_URL ||
      target.origin === SITE_URL.replace("://www.", "://");
    return !isSiteLink || isPagePathVisible(target.pathname, hiddenPages);
  } catch {
    return true;
  }
}
