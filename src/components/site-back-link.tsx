import Link from "next/link";

const sectionLabels: Record<string, string> = {
  "/apps": "Apps",
  "/writing": "Writing",
  "/components": "Components",
  "/designs": "Designs",
  "/journey": "Journey",
  "/projects": "Projects",
  "/skills": "Skills",
};

export function SiteBackLink({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  if (!segments.length) return null;

  const section = "/" + segments[0];
  let href = segments.length > 1 && Object.hasOwn(sectionLabels, section) ? section : "/";
  if (section === "/apps" && segments.length > 2) href = "/apps/" + segments[1];
  const label = href === "/" ? "Home" : sectionLabels[section];

  return (
    <nav aria-label="Back navigation" className="site-back-nav page-shell px-4 sm:px-6">
      <Link href={href} className="inline-flex min-h-10 items-center gap-2 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
        <span aria-hidden="true">&larr;</span> {href.startsWith("/apps/") ? "App overview" : label}
      </Link>
    </nav>
  );
}
