import Link from "next/link";
import { ChevronRight, Home } from "@/components/icons";
import { componentTitles, type ShowcaseComponentId } from "@/lib/component-showcase";

function segmentLabel(segment: string) {
  let label = segment;
  try {
    label = decodeURIComponent(segment);
  } catch {
    // Keep the original label for malformed URL encoding.
  }
  label = label.replace(/[-_]+/g, " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function SiteBreadcrumb({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length < 2 || (segments.length === 2 && segments[0] === "blog")) return null;

  const ancestors = segments.slice(0, -1).flatMap<{ label: string; href: string | null }>((segment, index) => {
    if (segments[0] === "journey" && index === 1 && segment === "activity") return [];
    if (segments[0] === "apps" && index === 2) return [{ label: "…", href: null }];
    if (segments[0] === "apps" && index > 2) return [];
    return [{ label: segmentLabel(segment), href: `/${segments.slice(0, index + 1).join("/")}` }];
  });
  const links = [{ label: "Home", href: "/" }, ...ancestors];
  const current = segments[segments.length - 1];
  const currentLabel = segments.length === 2 && segments[0] === "components" && Object.hasOwn(componentTitles, current)
    ? componentTitles[current as ShowcaseComponentId]
    : segmentLabel(current);

  return (
    <nav aria-label="Breadcrumb" className="page-shell px-4 text-sm sm:px-6">
      <ol className="flex items-center gap-2 py-4 text-muted-foreground sm:py-5">
        {links.map(({ label, href }) => (
          <li key={href ?? "omitted"} className="flex min-w-0 items-center gap-2">
            {href === "/" ? (
              <Link href="/" aria-label="Home" className="shrink-0 hover:text-foreground">
                <Home aria-hidden="true" className="size-4" />
              </Link>
            ) : href ? (
              <Link href={href} className="truncate hover:text-foreground hover:underline" title={label}>{label}</Link>
            ) : (
              <span aria-hidden="true">{label}</span>
            )}
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />
          </li>
        ))}
        <li aria-current="page" className="min-w-0 flex-1 truncate text-foreground" title={currentLabel}>
          {currentLabel}
        </li>
      </ol>
    </nav>
  );
}
