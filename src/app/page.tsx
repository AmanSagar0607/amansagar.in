import { TrafficInsights } from "@/components/traffic-insights";
import { GlassSurface } from "@/components/ui/glass-surface";
import { Button as GlassButton } from "@/components/liqui/button";
import { HeroMobileLaunchers } from "@/components/hero-playground";
import { AgentReadable } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import { ActivityAvatar, LocalTime } from "@/components/current-activity";
import { defaultActivity } from "@/lib/current-activity";
import { PortfolioBanner } from "@/components/portfolio-banner";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Code2,
  MapPin,
  NotebookPen,
  Focus,
} from "@/components/icons";
// import { GitHubContributions } from "@/components/github-contributions";
import { GitHubActivityCard } from "@/components/github-activity-card";
import { SectionNote } from "@/components/section-note";
// import { GitHubContributionsFallback } from "@/components/github-contributions";
import { PortfolioProjectGrid } from "@/components/portfolio-project-grid";
import {
  WorkExperience,
  type ExperienceItemType,
} from "@/components/work-experience";
import { type MDXFile } from "@/lib/mdx-utils";
import { getPublicPosts } from "@/lib/public-posts";
import { getPublicProjects } from "@/lib/public-projects";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { defaultSiteSettings, normalizeHomepageWritingTitle } from "@/lib/admin/site-settings";
import { SITE_URL } from "@/lib/site-url";

type BlogPostFrontmatter = {
  title: string;
  date: string;
  readTime?: string;
};

type BlogPost = Omit<MDXFile, "frontmatter"> & {
  frontmatter: BlogPostFrontmatter;
};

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
  const projects = (await getPublicProjects()).slice(0, 4);
  const settings = await getPublicSiteSettings();
  const details = profileDetails
    .map((item) => {
      if (item.label === "Focus")
        return { ...item, value: settings.profileFocus ?? item.value };
      if (item.label === "Current")
        return { ...item, value: settings.profileRole ?? item.value };
      if (item.label === "Location")
        return { ...item, value: settings.profileLocation ?? item.value };
      if (item.label === "Availability")
        return { ...item, value: settings.profileAvailability ?? item.value };
      return item;
    });
  const activity = settings.activity ?? defaultActivity;
  const featuredName = settings.featuredProjectName ?? defaultSiteSettings.featuredProjectName;
  const featuredUrl = settings.featuredProjectUrl ?? defaultSiteSettings.featuredProjectUrl!;
  const featuredDescription = settings.featuredProjectDescription ?? defaultSiteSettings.featuredProjectDescription;
  const tagline = settings.profileTagline ?? defaultSiteSettings.profileTagline ?? "";

  return (
    <main className="page-shell home-page">
      <AgentReadable schema="Person" className="page-section home-profile-section" data={{
        id: "about", title: settings.siteTitle, url: "/", description: settings.profileBio ?? defaultSiteSettings.profileBio,
        fields: {
          Tagline: tagline, Building: featuredName, "Project URL": featuredUrl, "Project description": featuredDescription,
          ...Object.fromEntries(details.map(({ label, value }) => [label, value])),
        },
        structuredData: { email: settings.contactEmail, jobTitle: settings.profileRole, image: settings.profileImageUrl,
          sameAs: (settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []).filter(({ href }) => href.startsWith("https://")).map(({ href }) => href) },
      }}>
        <PortfolioBanner
          className="bg-transparent"
          compact
          avatarAction={<ActivityAvatar activity={activity} />}
          name={settings.siteTitle}
          showIllustration={false}
          showPortrait={false}
          showBanner={false}
          tagline={tagline}
          avatarSrc={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp"}
          siteLabel={new URL(SITE_URL).hostname.replace(/^www\./, "")}
          headingAs="h1"
        />

        <div className="page-heading">
          <div className="hero-minimal">
            {activity.building && <div className="hero-current-project">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-muted-foreground">Currently building</span>
                <Link
                  href={featuredUrl}
                  {...agentAction("open-project", featuredName ?? "Open project", { href: featuredUrl })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-current-project-link"
                >
                  {featuredName}
                </Link>
              </p>
              <p className="font-sans text-muted-foreground">
                {featuredDescription}
              </p>
            </div>}

            <div className="profile-detail-grid" data-hero-mobile>
              {details.map((item) => {
                const Icon = item.icon;
                const content = (
                  <>
                    <span className="profile-detail-icon" aria-hidden="true">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="sr-only">{item.label}: </span>
                    <span className="profile-detail-value">{item.value}</span>
                  </>
                );

                return (
                  <div key={item.label} className="profile-detail-row">
                    {content}
                  </div>
                );
              })}
            </div>

            <div data-hero-mobile><GitHubActivityCard /></div>
          </div>
        </div>
      </AgentReadable>

      <HeroMobileLaunchers />





      <section id="projects" className="page-section home-content-section scroll-mt-24">
        <GlassSurface />
        <SectionNote>Things I’m<br />building</SectionNote>
        <div className="section-bar home-section-heading">
          <h2 className="section-title">
            {settings.homepageProjectsTitle ?? "Projects"}
          </h2>
          <span className="mono-note">
            {settings.homepageProjectsDescription ??
              "Selected work with product screenshots and deployment proof."}
          </span>
        </div>
        <PortfolioProjectGrid
          projects={projects}
          description=""
          listing
        />
        <div className="screen-line-top flex justify-center p-4">
          <GlassButton render={<Link href="/projects" />} nativeButton={false}

            glass={{ material: "clear", radius: 22, bezel: 4, refraction: 12, frost: 0.35, specular: 0.55 }}
            className="cursor-pointer text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
          >
            View all projects
            <ArrowUpRight className="h-4 w-4" />
          </GlassButton>
        </div>
      </section>

      <section id="experience" className="page-section home-content-section scroll-mt-24">
        <GlassSurface />
        <div className="section-bar home-section-heading">
          <h2 className="section-title">Experience</h2>
        </div>
        <WorkExperience
          experiences={settings.workExperience ?? experiences}
          className="*:screen-line-bottom"
        />
      </section>

      <section id="writing" className="page-section home-content-section scroll-mt-24">
        <GlassSurface />
        <div className="section-bar home-section-heading">
          <h2 className="section-title">
            {normalizeHomepageWritingTitle(settings.homepageBlogTitle)}
          </h2>
          <span className="mono-note">
            {settings.homepageBlogDescription ??
              "Notes on AI agents, product engineering, and systems thinking."}
          </span>
        </div>
        <div className="list-grid gap-4">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/writing/${post.slug}`}
              className="site-glass-card overflow-hidden rounded-3xl border focus-visible:outline-offset-[-3px] [&>[data-glass-surface]]:hidden dark:[&>[data-glass-surface]]:block"
            >
              <GlassSurface />
              <div className="list-row">
                <div className="flex items-start gap-3">
                  <NotebookPen className="text-muted-foreground mt-1 size-4 shrink-0" />
                  <span className="list-row-title">{post.frontmatter.title}</span>
                </div>
                <span className="list-row-meta">{formatReadMeta(post)}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="screen-line-top flex justify-center p-4">
          <GlassButton render={<Link href="/writing" />} nativeButton={false}

            glass={{ material: "clear", radius: 22, bezel: 4, refraction: 12, frost: 0.35, specular: 0.55 }}
            className="cursor-pointer text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
          >
            All posts
            <ArrowUpRight className="h-4 w-4" />
          </GlassButton>
        </div>
      </section>

      <section id="traffic-insights" className="page-section home-content-section scroll-mt-24" aria-labelledby="traffic-insights-title">
        <GlassSurface />
        <div className="section-bar home-section-heading">
          <h2 id="traffic-insights-title" className="section-title">Traffic insights</h2>
          <span className="mono-note">Last 7 days · Powered by Zappa</span>
        </div>
        <TrafficInsights />
      </section>

      <section id="socials" className="home-socials scroll-mt-24" aria-label="Socials">
        <span>Say hello <Link href={`mailto:${settings.contactEmail}`} className="link-underline">{settings.contactEmail}</Link></span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {(settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []).filter(({ href }) => !href.toLowerCase().startsWith("mailto:")).map((item) => (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              {item.label}
            </Link>
          ))}
        </div>
        {activity.clock && <span className="whitespace-nowrap"><LocalTime timezone={activity.timezone} /></span>}
      </section>
    </main>
  );
}
