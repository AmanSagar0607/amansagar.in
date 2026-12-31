import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { StudioAbout } from "@/components/studio/studio-about";
import { resolveSiteDesign } from "@/lib/site-design";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const description = settings.aboutDescription ?? defaultSiteSettings.aboutDescription;
  return {
    title: "About", description,
    alternates: { canonical: "/about" },
    openGraph: { title: "About | Aman Sagar", description, url: "/about", type: "website" },
  };
}

export default async function AboutPage() {
  if (!(await isPublicPageVisible("/about"))) notFound();
  const settings = await getPublicSiteSettings();
  if (resolveSiteDesign(settings) === "studio") return <StudioAbout />;
  return (
    <main className="page-shell">
      <section className="page-section">
        <PageHeader
          eyebrow="About"
          illustration="about"
          title="about."
          description={settings.aboutDescription ?? defaultSiteSettings.aboutDescription ?? ""}
          meta="Product-minded engineering"
        />

        <div className="px-4 py-6">
          <div className="hero-copy mx-auto w-full max-w-[680px]">
            {(settings.aboutParagraphs ?? defaultSiteSettings.aboutParagraphs ?? []).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </div>
      </section>
    </main>
  );
}
