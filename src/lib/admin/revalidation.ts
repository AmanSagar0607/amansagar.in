export type ContentKind =
  | "post"
  | "page"
  | "project"
  | "app"
  | "activity"
  | "track"
  | "challenge"
  | "achievement"
  | "settings";
export interface RevalidationTarget {
  path: string;
  type?: "page" | "layout";
}

/** Public routes that must be invalidated after a successful CMS commit. */
export function affectedPublicPaths(
  kind: ContentKind,
  identifier: string,
): RevalidationTarget[] {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(identifier))
    throw new Error("Invalid content identifier");
  const targets: RevalidationTarget[] = [
    { path: "/" },
    { path: "/sitemap.xml" },
    { path: "/journey" },
    { path: "/achievements" },
  ];
  if (kind === "settings")
    targets.push(
      { path: "/", type: "layout" },
      { path: "/about" },
      { path: "/components" },
      { path: "/projects" },
      { path: "/projects/[slug]", type: "page" },
      { path: "/apps" },
      { path: "/apps/[appSlug]", type: "page" },
      { path: "/apps/[appSlug]/[...pageSlug]", type: "page" },
      { path: "/writing" },
      { path: "/writing/[slug]", type: "page" },
      { path: "/skills" },
      { path: "/skills/[slug]", type: "page" },
      { path: "/journey" },
      { path: "/journey/[slug]", type: "page" },
      { path: "/journey/activity/[slug]", type: "page" },
      { path: "/achievements" },
      { path: "/contact" },
    );
  if (kind === "page")
    targets.push({ path: `/${identifier}` }, { path: "/", type: "layout" });
  if (kind === "post")
    targets.push(
      { path: "/writing" },
      { path: `/writing/${identifier}` },
      { path: "/journey/[slug]", type: "page" },
      { path: "/journey/activity/[slug]", type: "page" },
      { path: "/projects/[slug]", type: "page" },
    );
  if (kind === "project")
    targets.push(
      { path: "/projects" },
      { path: `/projects/${identifier}` },
      { path: "/journey/[slug]", type: "page" },
      { path: "/journey/activity/[slug]", type: "page" },
      { path: "/writing/[slug]", type: "page" },
    );
  if (kind === "app")
    targets.push(
      { path: "/apps" },
      { path: `/apps/${identifier}` },
      { path: "/apps/[appSlug]/[...pageSlug]", type: "page" },
    );
  if (kind === "activity" || kind === "track")
    targets.push(
      {
        path:
          kind === "activity"
            ? `/journey/activity/${identifier}`
            : `/journey/${identifier}`,
      },
      { path: "/journey/[slug]", type: "page" },
      { path: "/journey/activity/[slug]", type: "page" },
      { path: "/projects/[slug]", type: "page" },
      { path: "/writing/[slug]", type: "page" },
    );
  return targets.filter(
    (target, index) =>
      targets.findIndex(
        (other) => other.path === target.path && other.type === target.type,
      ) === index,
  );
}
