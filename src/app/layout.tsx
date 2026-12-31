import { ArcBandsBackground } from "@/components/ui/arc-bands-background";
import { WinterTheme } from "@/components/winter/winter-theme";
import { defaultWinterTheme } from "@/lib/winter-theme";
import "@/components/winter/winter.css";
import { resolveSiteDesign } from "@/lib/site-design";
import { Garden } from "@/components/studio/garden";
import { studioCopy } from "@/lib/studio-copy";
import { GlobalPlayground } from "@/components/global-playground";
import { cookies, headers } from "next/headers";
import { getRepoStars } from "@/lib/github-stars";
import { getLatestWorkYear } from "@/lib/studio-content";
import { parseStudioLayout, studioLayoutCookie } from "@/lib/studio-layout";
import { isComposedAgentPage } from "@/lib/agent-action";
import { SITE_URL } from "@/lib/site-url";
import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { DesktopSponsorPopover } from "@/components/sponsor-popover";
import { Footer } from "@/components/navbar/footer";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/rare-toast";
import { SiteChrome } from "@/components/site-chrome";
import { GlyphBackground } from "@/components/animate-ui/backgrounds/glyph";
import "./globals.css";
import "@/components/studio/studio.css";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { getPublicPages } from "@/lib/public-pages";
import { contentWidth, defaultSiteSettings, normalizeNavigationItems, type NavigationItem } from "@/lib/admin/site-settings";
import { isPublicLinkVisible } from "@/lib/public-page-visibility";
import { Analytics } from "@aman-sagar06077/zappa-analytics/next";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400"],
});

const siteUrl = SITE_URL;
const zappaProjectId = process.env.NEXT_PUBLIC_ZAPPA_PROJECT_ID;
const zappaWriteKey = process.env.NEXT_PUBLIC_ZAPPA_WRITE_KEY;
const zappaEndpoint = process.env.NEXT_PUBLIC_ZAPPA_ENDPOINT;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const { siteTitle, profileRole, socialLinks } = settings;
  const studioRole = resolveSiteDesign(settings) === "studio" ? settings.studioRole || studioCopy.studioRole : undefined;
  // The studio headline replaces the job title that opens the CMS description; any other description is used as written.
  const siteDescription = studioRole ? settings.siteDescription.replace(/^Software Engineer\b/, () => studioRole) : settings.siteDescription;
  const role = profileRole || "Software Engineer";
  const title = `${siteTitle} | ${studioRole ?? (role === "Software Engineer" ? "Software Engineer building AI tools and products" : role)}`;
  const xHandle = socialLinks?.find((link) => link.label.toLowerCase() === "x")?.handle;
  return {
    metadataBase: new URL(siteUrl),
    applicationName: siteTitle,
    title: {
      default: title,
      template: `%s | ${siteTitle}`,
    },
    description: siteDescription,
    keywords: [
      "Aman Sagar",
      "Software Engineer India",
      "AI agents",
      "TrueMemory",
      "RAG pipelines",
      "retrieval systems",
      "GenAI products",
    ],
    authors: [{ name: siteTitle, url: siteUrl }],
    creator: siteTitle,
    publisher: siteTitle,
    alternates: { canonical: "/" },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { url: "/brand-light.png", sizes: "48x48", type: "image/png", media: "(prefers-color-scheme: light)" },
        { url: "/brand-dark.png", sizes: "48x48", type: "image/png", media: "(prefers-color-scheme: dark)" },
      ],
      apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    },
    openGraph: {
      title,
      description: siteDescription,
      url: siteUrl,
      siteName: siteTitle,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: siteDescription,
      ...(xHandle && /^@[A-Za-z0-9_]{1,15}$/.test(xHandle) ? { creator: xHandle } : {}),
      images: ["/opengraph-image"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getPublicSiteSettings();
  const studio = resolveSiteDesign(settings) === "studio";
  const layout = parseStudioLayout((await cookies()).get(studioLayoutCookie)?.value);
  const [workYear, siteStars] = studio
    ? await Promise.all([getLatestWorkYear(), getRepoStars("https://github.com/AmanSagar0607/amansagar.in")]) : [];
  const shellWidth = settings.contentWidth ?? contentWidth.default;
  const desktopCardsFrom = Math.max(1320, shellWidth + 640);
  const hiddenPages = settings.hiddenPages ?? [];
  const requestHeaders = await headers();
  const initialView = requestHeaders.get("x-portfolio-agent-view-hint") === "machine" ? "machine" : "human";
  const agentPath = requestHeaders.get("x-portfolio-agent-path");
  const agentPage = initialView === "machine" && agentPath && !isComposedAgentPage(agentPath)
    ? (await (await import("@/lib/agent-catalog")).getAgentPages()).find((page) => page.path === agentPath)
    : undefined;
  const agentDocument = agentPage ? {
    path: agentPage.path,
    data: { id: "page-document", title: agentPage.title, url: agentPage.path, description: agentPage.description,
      markdown: agentPage.markdown, date: agentPage.date, tags: agentPage.tags },
  } : undefined;
  const externalLinks = {
    github: settings.socialLinks?.find((link) => link.label.toLowerCase() === "github")?.href ?? "https://github.com/AmanSagar0607",
    x: settings.socialLinks?.find((link) => link.label.toLowerCase() === "x")?.href ?? "https://x.com/amansagar0607",
    resume: "/resume",
  };
  const configuredNavigation = settings.navigationItems ?? defaultSiteSettings.navigationItems ?? [];
  const navigationItems = [
    ...normalizeNavigationItems(configuredNavigation),
    ...(!configuredNavigation.some((item) => item.href === "/designs") ? [{
      id: "designs", label: "designs", href: "/designs", placement: "more", desktop: true, tablet: true, mobile: true,
    } satisfies NavigationItem] : []),
    ...(await getPublicPages())
      .filter((page) => page.showInNavigation && !["components", "designs"].includes(page.slug) && !configuredNavigation.some((item) => item.href === `/${page.slug}`))
      .map((page): NavigationItem => ({
        id: `page-${page.slug}`,
        label: page.navigationTitle?.trim() || page.title,
        href: `/${page.slug}`,
        placement: "more",
        desktop: true,
        tablet: true,
        mobile: true,
      })),
  ].map((item) => item.id === "resume"
    ? { ...item, href: externalLinks.resume, external: true }
    : item).filter((item) => isPublicLinkVisible(item.href, hiddenPages));
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth" data-design={studio ? "studio" : undefined} data-layout={studio ? layout : undefined}>
      <body
        className={`app-body ${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute={["class", "data-theme"]}
          defaultTheme="system"
          enableSystem
          themes={studio ? ["light", "dark", "sky"] : undefined}
        >
          <div className="app-frame bg-background text-foreground min-h-screen" style={{ "--shell-max": `${shellWidth}px` } as CSSProperties}>
            {!studio && <style>{`@media (min-width: ${desktopCardsFrom}px) { [data-hero-desktop] { display: block; } [data-hero-mobile] { display: none; } }`}</style>}
            {studio && <Garden />}
            {!studio && (!settings.siteBackground || settings.siteBackground === "glyph") && <div className="site-glyph-layer" aria-hidden="true">
              <GlyphBackground pointerScope="viewport" fontSize={12} />
            </div>}
            {settings.siteBackground === "arc-bands" && <ArcBandsBackground />}
            {settings.siteBackground === "gradient" && <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(100,160,220,0.18),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(180,130,200,0.16),transparent_60%)]" />}
            <WinterTheme theme={settings.winterTheme ?? defaultWinterTheme} />
            <Toaster position="top-center" />
            <GlobalPlayground settings={settings} studio={studio}>
            <SiteChrome
              showBackLink={settings.showBackLink !== false}
              initialView={initialView}
              agentDocument={agentDocument}
              header={<Navbar studio={studio} year={workYear} stars={siteStars} items={navigationItems} externalLinks={externalLinks} hiddenPages={hiddenPages} sponsors={settings.sponsors?.ads} />}
              sponsor={settings.sponsors?.ads.length ? <DesktopSponsorPopover ads={settings.sponsors.ads} placement={settings.sponsors.placement} /> : null}
              footer={<Footer links={settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []} visibility={settings.footerVisibility} />}
            >
              {children}
            </SiteChrome>
            </GlobalPlayground>
          </div>
        </ThemeProvider>
        {zappaProjectId && zappaWriteKey && zappaEndpoint ? (
          <Analytics
            projectId={zappaProjectId}
            writeKey={zappaWriteKey}
            endpoint={zappaEndpoint}
          />
        ) : null}
<script data-crease-install dangerouslySetInnerHTML={{ __html: "window.addEventListener('load', function () { var s = document.createElement('script'); s.src = \"https://crease-bice.vercel.app/crease.js\"; s.onload = function () { if (window.crease) window.crease.init({ projectId: \"752c8641-2616-4a38-88f3-2dade631f6d3\", endpoint: \"https://crease-bice.vercel.app/api/events\" }); }; document.head.appendChild(s); }, { once: true });" }} />
</body>
    </html>
  );
}
