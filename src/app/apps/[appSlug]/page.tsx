import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site-url";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { ActivityMarkdown } from "@/components/journey/activity-markdown";
import { PageHeader } from "@/components/page-header";
import { getPublicApp } from "@/lib/public-apps";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { notFound } from "next/navigation";

type RouteProps = { params: Promise<{ appSlug: string }> };

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { appSlug } = await params;
  if (!(await isPublicPageVisible("/apps"))) return {};
  const app = await getPublicApp(appSlug);
  if (!app) return {};
  const title = app.seoTitle?.trim() || app.title;
  const description = app.seoDescription?.trim() || app.description;
  const canonical = `/apps/${app.slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website", ...(app.coverImage ? { images: [app.coverImage] } : {}) },
    twitter: { card: app.coverImage ? "summary_large_image" : "summary", title, description, ...(app.coverImage ? { images: [app.coverImage] } : {}) },
  };
}

export default async function AppDetailPage({ params }: RouteProps) {
  const { appSlug } = await params;
  if (!(await isPublicPageVisible("/apps"))) notFound();
  const app = await getPublicApp(appSlug);
  if (!app) notFound();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.title,
    description: app.description,
    applicationCategory: app.category,
    operatingSystem: app.platform,
    url: new URL(`/apps/${app.slug}`, SITE_URL).toString(),
    ...(app.launchUrl ? { installUrl: app.launchUrl } : {}),
    ...(app.coverImage ? { image: app.coverImage } : {}),
  };
  // Some imported app docs start with the same heading and tagline as the header.
  const markdown = app.content?.trim() ?? "";
  const heading = markdown.match(/^#{1,2}[ \t]+([^\r\n]+)(?:\r?\n|$)/);
  let body = heading?.[1].trim() === app.title.trim()
    ? markdown.slice(heading[0].length).trimStart()
    : markdown;
  const tagline = app.tagline?.trim() || app.description;
  const firstLine = body.split(/\r?\n/, 1)[0];
  if (firstLine.trim() === tagline) body = body.slice(firstLine.length).trimStart();
  const hasIntro = body.startsWith(app.title + " ") || body.startsWith(app.description);
  const pages = [...app.pages].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <main className="page-shell">
      <section className="page-section px-4">
        {app.coverImage && <div className="border-border bg-muted relative mt-2 aspect-[2/1] overflow-hidden rounded-xl border"><Image src={app.coverImage} alt={`${app.title} cover`} fill priority unoptimized sizes="(max-width: 1280px) 100vw, 1200px" className="object-cover" /></div>}
        <PageHeader className="px-0! pt-3! pb-0!" eyebrow={`${app.category} · ${app.platform}`} illustration="apps" title={app.title} description={tagline} meta={app.featured ? "Featured app" : undefined} />
        {(app.launchUrl || app.sourceUrl) && (
          <div className="flex flex-wrap gap-3">
            {app.launchUrl && <a href={app.launchUrl} target="_blank" rel="noopener noreferrer" className="bg-primary text-primary-foreground hover:opacity-90 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium">Open app <ArrowUpRight className="size-4" /></a>}
            {app.sourceUrl && <a href={app.sourceUrl} target="_blank" rel="noopener noreferrer" className="article-glass-action inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium">View source <ArrowUpRight className="size-4" /></a>}
          </div>
        )}
        {app.technologies.length > 0 && <section className="flex flex-wrap items-center gap-x-3 gap-y-2"><h2 className="text-xs font-medium text-muted-foreground">Built with</h2><ul className="flex flex-wrap gap-2">{app.technologies.map((tech) => <li key={tech} className="rounded-full border border-border px-2.5 py-1 text-xs">{tech}</li>)}</ul></section>}
        <article className="min-w-0 space-y-4 border-t border-border pt-5">
          {!hasIntro && tagline !== app.description && <p className="leading-relaxed">{app.description}</p>}
          {body && <ActivityMarkdown content={body} />}
        </article>
        {pages.length > 0 && <nav aria-label={`${app.title} pages`}><h2 className="text-sm font-semibold">More about this app</h2><ul className="mt-2 space-y-1">{pages.map((page) => <li key={page.slug}><Link className="text-muted-foreground hover:text-foreground inline-flex min-h-9 items-center text-sm underline-offset-4 hover:underline" href={`/apps/${app.slug}/${page.slug}`}>{page.title}</Link></li>)}</ul></nav>}
        {app.screenshots.length > 0 && <section className="pb-4"><h2 className="mb-4 text-lg font-semibold">Screenshots</h2><div className="grid gap-4 sm:grid-cols-2">{app.screenshots.map((src, index) => <div key={`${src}-${index}`} className="border-border bg-muted relative aspect-video overflow-hidden rounded-lg border"><Image src={src} alt={`${app.title} screenshot ${index + 1}`} fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" /></div>)}</div></section>}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      </section>
    </main>
  );
}
