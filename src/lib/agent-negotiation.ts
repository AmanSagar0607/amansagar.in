function mediaQuality(header: string, media: string) {
  let quality = 0;
  for (const range of header.split(",")) {
    const [type, ...parameters] = range.trim().toLowerCase().split(";");
    if (type.trim() !== media) continue;
    const q = parameters.map((value) => value.trim()).find((value) => value.startsWith("q="));
    const value = q ? Number(q.slice(2)) : 1;
    if (Number.isFinite(value) && value >= 0 && value <= 1) quality = Math.max(quality, value);
  }
  return quality;
}

export function prefersMarkdown(accept: string) {
  const markdown = mediaQuality(accept, "text/markdown");
  return markdown > 0 && markdown >= mediaQuality(accept, "text/html");
}

export function agentExportTarget(path: string, accept: string) {
  if (path === "/openapi.json" || path === "/feed.json") return null;
  if (!/^(?:\/[a-z0-9-]+)*\/?(?:\.(?:md|json))?$/i.test(path)) return null;
  if (/^\/(?:admin|api|agent-export|lottie|social|r)(?:[/.]|$)/i.test(path)) return null;
  const extension = path.match(/\.(md|json)$/)?.[1];
  if (!extension && !prefersMarkdown(accept)) return null;
  const clean = extension ? path.slice(0, -(extension.length + 1)) : path;
  const resource = extension && clean === "/index" ? "/" : clean.replace(/\/$/, "") || "/";
  return { resource, format: extension === "json" ? "json" : "md" };
}
