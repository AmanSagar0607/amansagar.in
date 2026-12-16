type Param = string | number | boolean | null | Param[] | { [key: string]: Param | undefined };

export function agentAction(action: string, label: string, params: Record<string, Param> = {}) {
  return { "data-action": action, "aria-label": label, "data-action-params": JSON.stringify(params) };
}

export function isComposedAgentPage(path: string) {
  return path === "/" || path === "/contact" || path === "/projects" ||
    path.startsWith("/projects/") || path.startsWith("/writing/");
}
