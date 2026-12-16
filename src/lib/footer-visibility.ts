export type FooterVisibility = {
  mode: "all" | "none" | "include" | "exclude";
  paths: string[];
};

export const defaultFooterVisibility: FooterVisibility = { mode: "all", paths: [] };

function normalizePath(path: string) {
  return path.trim().replace(/^\/blog(?=\/|$)/, "/writing").replace(/\/+$/, "") || "/";
}

export function validateFooterVisibility(input: unknown): FooterVisibility {
  if (input === undefined) return defaultFooterVisibility;
  if (!input || typeof input !== "object") throw new Error("Invalid footer settings.");
  const { mode, paths } = input as Partial<FooterVisibility>;
  if (mode !== "all" && mode !== "none" && mode !== "include" && mode !== "exclude")
    throw new Error("Choose where to show the footer details.");
  if (!Array.isArray(paths) || paths.length > 200 || paths.some(path =>
    typeof path !== "string" || path.length > 300 || (path.trim() !== "" && !/^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)*\/?)?$/i.test(path.trim()))))
    throw new Error("Enter up to 200 page paths, one per line, such as / or /projects/zappa.");
  return { mode, paths: [...new Set(paths.filter(path => path.trim()).map(normalizePath))] };
}

export function showFooterDetails(pathname: string, settings = defaultFooterVisibility) {
  if (settings.mode === "all") return true;
  if (settings.mode === "none") return false;
  const matches = settings.paths.some(path => normalizePath(path) === normalizePath(pathname));
  return settings.mode === "include" ? matches : !matches;
}
