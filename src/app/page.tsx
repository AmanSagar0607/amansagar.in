import { Suspense } from "react";
import { PortfolioBanner } from "@/components/portfolio-banner";
import { SponsorPopover } from "@/components/sponsor-popover";
import Link from "next/link";
import { TechnologyMark } from "@/components/technology-mark";
import {
  ArrowUpRight,
  Clock3,
  Code2,
  Github,
  Mail,
  MapPin,
  NotebookPen,
  Focus,
} from "@/components/icons";
import { GitHubActivityCard } from "@/components/github-activity-card";
import { SiteColophon } from "@/components/site-colophon";
import { SectionNote } from "@/components/section-note";
import { GitHubContributionsFallback } from "@/components/github-contributions";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PortfolioProjectGrid } from "@/components/portfolio-project-grid";
import {
  WorkExperience,
  type ExperienceItemType,
} from "@/components/work-experience";
import { getCachedContributions } from "@/lib/get-cached-contributions";
import { type MDXFile } from "@/lib/mdx-utils";
import { getPublicPosts } from "@/lib/public-posts";
import { getPublicProjects } from "@/lib/public-projects";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { SITE_URL } from "@/lib/site-url";
import { serializeJsonLd } from "@/lib/json-ld";

type BlogPostFrontmatter = {
  title: string;
  date: string;
  readTime?: string;
};

type BlogPost = Omit<MDXFile, "frontmatter"> & {
  frontmatter: BlogPostFrontmatter;
};

const techStack = [
  { label: "Language", items: ["TypeScript", "JavaScript", "Python"] },
  { label: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "shadcn/ui", "Radix UI", "Base UI", "Motion", "Expo", "TanStack", "MobX-State-Tree"] },
  { label: "Backend & Database", items: ["Node.js", "Python", "Bun", "PostgreSQL", "MongoDB", "Redis", "nginx"] },
  { label: "Workflow & AI", items: ["Cursor", "Claude", "Gemini", "ChatGPT", "Git", "GitHub", "Docker", "Vercel"] },
  { label: "Analytics", items: ["OpenPanel", "PostHog"] },
  { label: "Design", items: ["Figma", "Paper", "Photoshop"] },
];

const experiences: ExperienceItemType[] = [
  {
    id: "nirnaya",
    companyName: "Nirnaya - Ministry of Defence",
    isCurrentEmployer: true,
    positions: [
      {
        id: "nirnaya-sd",
        title: "Software Engineer",
        employmentType: "Full-time",
        employmentPeriod: { start: "10.2025" },
        description:
          "- Built secure internal web platforms and production dashboards for operational workflows.\n- Developed full-stack features across UI, APIs, and data pipelines.\n- Shipped product improvements with a strong focus on usability, performance, and delivery discipline.",
        skills: ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
      },
    ],
  },
  {
    id: "triggrsweb",
    companyName: "TriggrsWeb Solutions",
    positions: [
      {
        id: "triggrsweb-mern",
        title: "MERN Stack Developer",
        employmentType: "Full-time",
        employmentPeriod: { start: "04.2025", end: "10.2025" },
        description:
          "- Built modular client-facing applications and worked across UI, APIs, and deployment flows.\n- Contributed to reusable systems and smoother release cycles across projects.",
        skills: ["React", "Node.js", "MongoDB", "Express"],
      },
    ],
  },
  {
    id: "khuladibba",
    companyName: "Khuladibba Enterprises",
    positions: [
      {
        id: "khuladibba-fsd",
        title: "Full Stack Developer",
        employmentType: "Full-time",
        employmentPeriod: { start: "10.2024", end: "03.2025" },
        description:
          "- Shipped e-commerce and product features with a focus on performance, UX, and delivery.\n- Helped turn business requirements into working product experiences quickly.",
        skills: ["Next.js", "React", "Node.js", "Tailwind CSS"],
      },
    ],
  },
];

const socialLinks = [
  {
    label: "GitHub",
    handle: "@AmanSagar0607",
    href: "https://github.com/AmanSagar0607",
  },
  {
    label: "LinkedIn",
    handle: "/in/amansagar0607",
    href: "https://www.linkedin.com/in/amansagar0607/",
  },
  {
    label: "X",
    handle: "@amansagar0607",
    href: "https://x.com/amansagar0607",
  },
  {
    label: "Medium",
    handle: "@amansagar0607",
    href: "https://medium.com/@amansagar0607",
  },
  {
    label: "Behance",
    handle: "@amansagar0607",
    href: "https://behance.net/amansagar0607",
  },
  {
    label: "Email",
    handle: "amansagar0307@gmail.com",
    href: "mailto:amansagar0307@gmail.com",
  },
];

const profileDetails = [
  {
    label: "Focus",
    value: "AI systems",
    icon: Focus,
  },
  {
    label: "Current",
    value: "Software Engineer",
    icon: Code2,
  },
  {
    label: "Location",
    value: "India",
    icon: MapPin,
  },
  {
    label: "Availability",
    value: "Open to product work",
    icon: Clock3,
  },
  {
    label: "GitHub",
    value: "AmanSagar0607",
    href: "https://github.com/AmanSagar0607",
    icon: Github,
  },
  {
    label: "Email",
    value: "amansagar0307@gmail.com",
    href: "mailto:amansagar0307@gmail.com",
    icon: Mail,
  },
];

function formatReadMeta(post: BlogPost) {
  if (post.frontmatter.readTime)
    return post.frontmatter.readTime.replace("Read", "read");

  return new Date(post.frontmatter.date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default async function Home() {
  if (!(await isPublicPageVisible("/"))) notFound();
  const posts = ((await getPublicPosts()) as unknown as BlogPost[])
    .sort(
      (a, b) =>
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime(),
    )
    .slice(0, 4);
  const projects = await getPublicProjects();
  const settings = await getPublicSiteSettings();
  const github = (
    settings.socialLinks ??
    defaultSiteSettings.socialLinks ??
    []
  ).find((link) => link.label.toLowerCase() === "github");
  const githubUsername = github?.href.match(
    /^https:\/\/github\.com\/([a-z\d](?:[a-z\d-]{0,38}))(?:\/)?$/i,
  )?.[1];
  const details = profileDetails
    .filter((item) => item.label !== "GitHub" || github)
    .map((item) => {
      if (item.label === "Focus")
        return { ...item, value: settings.profileFocus ?? item.value };
      if (item.label === "Current")
        return { ...item, value: settings.profileRole ?? item.value };
      if (item.label === "Location")
        return { ...item, value: settings.profileLocation ?? item.value };
      if (item.label === "Availability")
        return { ...item, value: settings.profileAvailability ?? item.value };
      if (item.label === "Email")
        return {
          ...item,
          value: settings.contactEmail,
          href: `mailto:${settings.contactEmail}`,
        };
      if (item.label === "GitHub" && github)
        return {
          ...item,
          value: github.handle || github.label,
          href: github.href,
        };
      return item;
    });
  const displayedStack = settings.technologyStack ?? techStack;
  const contributions = githubUsername
    ? getCachedContributions(githubUsername)
    : null;

  return (
    <main className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Aman Sagar",
        jobTitle: "Software Engineer",
        worksFor: { "@type": "Organization", name: "Nirnaya" },
        address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
        url: SITE_URL,
        email: settings.contactEmail,
        knowsAbout: ["AI Systems", "Developer Tools", "Product Engineering"],
        sameAs: Array.from(new Set([
          "https://github.com/AmanSagar0607",
          ...[...(defaultSiteSettings.socialLinks ?? []), ...(settings.socialLinks ?? [])]
            .filter((link) => /^(linkedin|medium|peerlist)$/i.test(link.label))
            .map((link) => link.href),
        ])),
      }) }} />
      <section id="about" className="page-section">
        <PortfolioBanner
          name={settings.siteTitle}
          tagline={settings.profileTagline ?? defaultSiteSettings.profileTagline ?? ""}
          avatarSrc={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp"}
          status={settings.profileStatus}
          siteLabel={new URL(SITE_URL).hostname.replace(/^www\./, "")}
          headingAs="h1"
          className="screen-line-bottom"
          interactive
        >
          <p>{settings.profileBio ?? defaultSiteSettings.profileBio}</p>
        </PortfolioBanner>

        <div className="page-heading">
          <div className="hero-minimal">
            <div className="hero-minimal-head">
              <div className="hero-role-row hero-role-row-inline">
                <span className="hero-role-label">
                  {settings.profileRole ?? defaultSiteSettings.profileRole}
                </span>
                {github && (
                  <Link
                    href={github.href}
                    target="_blank"
                    className="hero-role-link"
                  >
                    {github.handle || github.label}
                  </Link>
                )}
              </div>
              <div className="hero-role-row hero-role-row-build">
                <span className="hero-role-label">Building</span>
                <Link
                  href={
                    settings.featuredProjectUrl ??
                    defaultSiteSettings.featuredProjectUrl!
                  }
                  target="_blank"
                  className="hero-role-link"
                >
                  {settings.featuredProjectName ??
                    defaultSiteSettings.featuredProjectName}
                </Link>
                <span className="text-muted-foreground text-sm leading-6">
                  {settings.featuredProjectDescription ??
                    defaultSiteSettings.featuredProjectDescription}
                </span>
              </div>
              <p className="text-muted-foreground max-w-2xl text-sm leading-6">
                {settings.profileBio ?? defaultSiteSettings.profileBio}
              </p>
            </div>

            <div className="profile-detail-grid">
              {details.map((item) => {
                const Icon = item.icon;
                const content = (
                  <>
                    <span className="profile-detail-icon" aria-hidden="true">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="sr-only">{item.label}: </span>
                    <span className="profile-detail-value">{item.value}</span>
                    {item.href ? <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> : null}
                  </>
                );

                const trigger = item.href ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    className="profile-detail-row"
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    {content}
                  </Link>
                ) : (
                  <button type="button" className="profile-detail-row">
                    {content}
                  </button>
                );
                return (
                  <Tooltip key={item.label}>
                    <TooltipTrigger asChild>{trigger}</TooltipTrigger>
                    <TooltipContent showArrow={false} sideOffset={6} className="max-w-72">
                      {item.label}: {item.value}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>

            {contributions && github && (
              <Suspense fallback={<GitHubContributionsFallback />}>
                <GitHubActivityCard
                  contributions={contributions}
                  profileUrl={github.href}
                />
              </Suspense>
            )}
          </div>
        </div>
      </section>

      <div className="stripe-divider" />

      <SponsorPopover
        ads={settings.sponsors?.ads ?? []}
        side={settings.sponsors?.placement === "top-right" ? "bottom" : "top"}
        className={`hidden border bg-background shadow-sm xl:fixed xl:right-5 xl:z-20 xl:inline-flex ${settings.sponsors?.placement === "top-right" ? "xl:top-32" : "xl:bottom-20"}`}
        contentClassName="hidden xl:block"
      />

      <section id="stack" className="page-section scroll-mt-24">
        <SectionNote>Tools behind<br />the work</SectionNote>
        <div className="section-bar screen-line-top screen-line-bottom">
          <h2 className="section-title">Stack</h2>
          <span className="mono-note">
            Tools I use to build digital products.
          </span>
        </div>
        <div className="stack-groups list-grid">
          {displayedStack.map((group, index) => (
            <div
              key={group.label}
              className="stack-group screen-line-bottom grid gap-4 p-4 sm:grid-cols-[12rem_1fr]"
            >
              <div className="text-muted-foreground flex items-center gap-3 transition-opacity duration-150">
                <span className="font-mono text-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-lg">{group.label}</span>
              </div>
              <div className="stack-chip-grid">
                {group.items.map((label) => (
                  <span key={label} className="stack-chip">
                    <TechnologyMark
                      name={label}
                      className="stack-chip-icon"
                      fallback={<span className="stack-chip-icon stack-chip-badge" aria-hidden>{label.slice(0, 2)}</span>}
                    />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="stripe-divider" />

      <section id="projects" className="page-section scroll-mt-24">
        <SectionNote>Things I’m<br />building</SectionNote>
        <div className="section-bar screen-line-top screen-line-bottom">
          <h2 className="section-title">
            {settings.homepageProjectsTitle ?? "Projects"}
          </h2>
          <span className="mono-note">
            {settings.homepageProjectsDescription ??
              "Selected work with product screenshots and deployment proof."}
          </span>
        </div>
        <div className="section-copy"></div>
        <PortfolioProjectGrid
          projects={projects}
          description={settings.homepageProjectsDescription}
        />
        <div className="screen-line-top flex justify-center p-4">
          <Link
            href="/projects"
            className="bg-primary text-primary-foreground inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
          >
            View all projects
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <div className="stripe-divider" />

      <section id="writing" className="page-section scroll-mt-24">
        <div className="section-bar screen-line-top screen-line-bottom">
          <h2 className="section-title">
            {settings.homepageBlogTitle ?? "Blog"}
          </h2>
          <span className="mono-note">
            {settings.homepageBlogDescription ??
              "Notes on AI agents, product engineering, and systems thinking."}
          </span>
        </div>
        <div className="list-grid">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="screen-line-bottom list-row"
            >
              <div className="flex items-start gap-3">
                <NotebookPen className="text-muted-foreground mt-1 h-4 w-4" />
                <span className="list-row-title">{post.frontmatter.title}</span>
              </div>
              <span className="list-row-meta">{formatReadMeta(post)}</span>
            </Link>
          ))}
        </div>
        <div className="screen-line-top flex justify-center p-4">
          <Link
            href="/blog"
            className="bg-primary text-primary-foreground inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
          >
            All posts
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <div className="stripe-divider" />

      <section id="experience" className="page-section scroll-mt-24">
        <div className="section-bar screen-line-top screen-line-bottom">
          <h2 className="section-title">Experience</h2>
          <span className="mono-note">
            Structured using the same grouped work-experience component pattern.
          </span>
        </div>
        <div className="section-copy">
          Real roles, grouped by company, with expandable detail, tech tags, and
          auto-calculated duration from employment dates.
        </div>
        <WorkExperience
          experiences={settings.workExperience ?? experiences}
          className="*:screen-line-bottom"
        />
      </section>

      <div className="stripe-divider" />

      <section id="socials" className="page-section scroll-mt-24">
        <div className="section-bar screen-line-top screen-line-bottom">
          <h2 className="section-title">Socials</h2>
          <span className="mono-note">
            Compact link rows aligned to the same monochrome system.
          </span>
        </div>
        <div className="social-grid">
          {(settings.socialLinks ?? socialLinks).map((item) => (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              target="_blank"
              className="screen-line-bottom social-link"
            >
              <span className="social-label">{item.label}</span>
              <span className="social-handle">{item.handle}</span>
              <ArrowUpRight className="text-muted-foreground ml-auto h-4 w-4" />
            </Link>
          ))}
        </div>
      </section>
      <div className="stripe-divider" />
      <SiteColophon links={settings.socialLinks ?? socialLinks} />
    </main>
  );
}
