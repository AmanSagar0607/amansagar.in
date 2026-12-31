import "server-only";

/** The repository's real star count, cached for a day. Undefined when GitHub does not answer. */
export async function getRepoStars(url?: string): Promise<number | undefined> {
  const repo = url?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/)?.[1];
  if (!repo) return undefined;
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio" },
      next: { revalidate: 86400 }, signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return undefined;
    const { stargazers_count: stars } = await response.json();
    return Number.isInteger(stars) ? stars : undefined;
  } catch { return undefined; }
}
