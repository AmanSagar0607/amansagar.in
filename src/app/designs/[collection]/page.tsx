import { GlassSurface } from "@/components/ui/glass-surface";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { DesignItemPreview } from "@/components/design-item-preview";
import { designCollections, getDesignItems, type DesignCollection } from "@/lib/design-collections";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

type Props = { params: Promise<{ collection: string }> };

async function getCollection({ params }: Props) {
  const { collection } = await params;
  if (!Object.hasOwn(designCollections, collection) || !await isPublicPageVisible(`/designs/${collection}`)) notFound();
  return collection as DesignCollection;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const collection = await getCollection(props);
  return { ...designCollections[collection], alternates: { canonical: `/designs/${collection}` } };
}

export default async function DesignCollectionPage(props: Props) {
  const collection = await getCollection(props);
  const items = await getDesignItems(collection);
  return (
    <main className="page-shell">
      <section className="page-section">
        <PageHeader {...designCollections[collection]} illustration={collection === "motion" ? "components" : "projects"} />
        {items.length ? (
          <ul className="grid gap-4 px-4 pt-2 pb-6 sm:grid-cols-2 sm:px-6">
            {items.map(({ href, title, description, image, motion }) => (
              <li key={href} className="min-w-0">
                <Link href={href} className="site-glass-card group flex h-full flex-col gap-3 rounded-3xl border p-3 hover:bg-muted/10 focus-visible:outline-2 focus-visible:outline-offset-2"><GlassSurface />
                  <DesignItemPreview image={image} motion={motion} />
                  <div className="flex min-w-0 justify-between gap-3 px-2 pb-2">
                    <div className="min-w-0 space-y-2">
                      <h2 className="text-lg font-semibold tracking-tight [overflow-wrap:anywhere]">{title}</h2>
                      {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
                    </div>
                    <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="px-4 py-6 text-sm text-muted-foreground sm:px-6">No entries are available in this collection.</p>}
      </section>
    </main>
  );
}
