import { BackLink } from "@/components/back-link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Wall } from "@/components/studio/work-wall";
import { resolveSiteDesign } from "@/lib/site-design";
import { getStudioContent } from "@/lib/studio-content";

type Props = { params: Promise<{ year: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year } = await params;
  return { title: `Work from ${year}`, description: `Projects and writing from ${year}.`, alternates: { canonical: `/work/${year}` } };
}

export default async function YearPage({ params }: Props) {
  const { year } = await params;
  const { settings, products, craft, archive, writing } = await getStudioContent();
  const items = [...products, ...craft, ...archive, ...writing].filter((item) => String(item.year) === year);
  if (resolveSiteDesign(settings) !== "studio" || !items.length) notFound();
  return (
    <main className="studio-year">
      <div className="back-row"><BackLink /><h1>{year}</h1></div>
      <p>{items.length} {items.length === 1 ? "piece" : "pieces"} of work from {year}, on one wall.</p>
      <Wall items={items} />
    </main>
  );
}
