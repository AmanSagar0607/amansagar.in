import { BackLink } from "@/components/back-link";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GardenWalk, type Week } from "@/components/studio/garden-walk";
import { getCachedContributions } from "@/lib/get-cached-contributions";
import { resolveSiteDesign } from "@/lib/site-design";
import { showGardenWalk } from "@/lib/studio-copy";
import { getStudioContent } from "@/lib/studio-content";

export const metadata: Metadata = {
  title: "Garden walk", description: "A small game played on a year of real GitHub activity.", alternates: { canonical: "/garden" },
};

export default async function GardenPage() {
  const { settings } = await getStudioContent();
  const github = settings.socialLinks?.find(({ href }) => /^https:\/\/github\.com\/[a-z\d-]+\/?$/i.test(href))?.href;
  if (!showGardenWalk || resolveSiteDesign(settings) !== "studio" || !github) notFound();
  const today = new Date().toISOString().slice(0, 10);
  const days = (await getCachedContributions(new URL(github).pathname.replaceAll("/", "")).catch(() => []))
    .filter(({ date }) => date <= today).slice(-364);
  const weeks: Week[] = [];
  for (let start = 0; start < days.length; start += 7) {
    const week = days.slice(start, start + 7);
    weeks.push({ date: week[0].date, count: week.reduce((sum, { count }) => sum + count, 0) });
  }
  return (
    <main className="studio-game">
      <div className="back-row"><BackLink /><h1>Garden walk</h1></div>
      <p>Each step is one week of my public GitHub activity. Busier weeks stand taller, and every active week grows a flower.</p>
      {weeks.length ? <GardenWalk weeks={weeks} /> : <p>GitHub activity is unavailable right now.</p>}
      <p className="studio-all"><Link href={github} target="_blank" rel="noopener noreferrer">See the same year on GitHub</Link></p>
    </main>
  );
}
