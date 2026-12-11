import { unstable_cache } from "next/cache";

import type { Activity } from "@/components/contribution-graph";

type GitHubContributionsResponse = {
  contributions: Activity[];
};

const getContributionsForYear = unstable_cache(
  async (username: string, year: number) => {
    const response = await fetch(
      `${process.env.GITHUB_CONTRIBUTIONS_API_URL || "https://github-contributions-api.jogruber.de"}/v4/${encodeURIComponent(username)}?y=${year - 1}&y=${year}`,
    );
    if (!response.ok) {
      throw new Error(`GitHub contributions request failed: ${response.status}`);
    }
    const data = (await response.json()) as GitHubContributionsResponse;
    if (!Array.isArray(data.contributions)) {
      throw new Error("Invalid GitHub contributions response");
    }
    return data.contributions;
  },
  ["github-contributions"],
  { revalidate: 86400 },
);

export function getCachedContributions(username: string) {
  return getContributionsForYear(username, new Date().getUTCFullYear());
}
