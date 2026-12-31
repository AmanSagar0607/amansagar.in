import { ChevronDown } from "@/components/icons";
import { SantaCap } from "@/components/winter/decorations";
import { FeaturedStudioProject } from "@/components/featured-studio-project";
import { StudioHome } from "@/components/studio/studio-home";
import { resolveSiteDesign } from "@/lib/site-design";
import studioStyles from "@/components/product-first-studio.module.css";
import { GlassSurface } from "@/components/ui/glass-surface";
import { HeroMobileLaunchers } from "@/components/hero-playground";
import { AgentReadable } from "@/components/agent-readable";
import { ActivityAvatar } from "@/components/current-activity";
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
import {
  defaultSiteSettings,
  normalizeHomepageWritingTitle,
} from "@/lib/admin/site-settings";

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
  const design = resolveSiteDesign(await getPublicSiteSettings());
  if (design === "studio") return <StudioHome fallbackExperience={experiences} />;
  const posts = ((await getPublicPosts()) as unknown as BlogPost[])
    .sort(
      (a, b) =>
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime(),
    )
    .slice(0, 4);
  const allProjects = await getPublicProjects();
  const spotlight = allProjects.find(
    (project) =>
      project.src &&
      (project.slug === "zappa" ||
        project.title.toLowerCase().includes("zappa")),
  );
  const projects = allProjects.slice(0, 4);
  const settings = await getPublicSiteSettings();
  const details = profileDetails.map((item) => {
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
  const featuredName =
    settings.featuredProjectName ?? defaultSiteSettings.featuredProjectName;
  const featuredUrl =
    settings.featuredProjectUrl ?? defaultSiteSettings.featuredProjectUrl!;
  const featuredDescription =
    settings.featuredProjectDescription ??
    defaultSiteSettings.featuredProjectDescription;
  const tagline =
    settings.profileTagline ?? defaultSiteSettings.profileTagline ?? "";

  return (
    <main className={`page-shell home-page ${studioStyles.studio}`}>
      <AgentReadable
        schema="Person"
        className="page-section home-profile-section"
        data={{
          id: "about",
          title: settings.siteTitle,
          url: "/",
          description: settings.profileBio ?? defaultSiteSettings.profileBio,
          fields: {
            Tagline: tagline,
            Building: featuredName,
            "Project URL": featuredUrl,
            "Project description": featuredDescription,
            ...Object.fromEntries(
              details.map(({ label, value }) => [label, value]),
            ),
          },
          structuredData: {
            email: settings.contactEmail,
            jobTitle: settings.profileRole,
            image: settings.profileImageUrl,
            sameAs: (
              settings.socialLinks ??
              defaultSiteSettings.socialLinks ??
              []
            )
              .filter(({ href }) => href.startsWith("https://"))
              .map(({ href }) => href),
          },
        }}
      >
        <PortfolioBanner
          className="home-banner-hero bg-transparent"
          compact
          avatarAction={<ActivityAvatar activity={activity} />}
          name={settings.siteTitle}
          showIllustration={false}
          status={settings.profileStatus ?? "online"}
          showPortrait
          showBanner
          tagline=""
          portraitOverlay={<SantaCap className="winter-photo" />}
          avatarSrc={
            settings.profileImageUrl ??
            defaultSiteSettings.profileImageUrl ??
            "/aman-avatar.webp"
          }
          headingAs="h1"
        >
          <p className="text-sm leading-7">
            {settings.profileBio ?? defaultSiteSettings.profileBio}
          </p>
        </PortfolioBanner>

        <div className="page-heading">
          <div className="hero-minimal">
            <p className="text-muted-foreground text-sm leading-relaxed">
              {settings.profileRole ?? "Software Engineer"} ·{" "}
              {settings.profileLocation ?? "Delhi, India"}
            </p>
            {spotlight && <FeaturedStudioProject project={spotlight} />}
          </div>
        </div>
      </AgentReadable>

      <details data-hero-mobile className={studioStyles.studioDetails}>
        <summary>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold">Around the studio</span>
            <span className="text-muted-foreground block text-sm">About, music, and more</span>
          </span>
          <span aria-hidden="true" className={studioStyles.studioChevron}>
            <ChevronDown className="size-4" />
          </span>
        </summary>
        <div className="space-y-5 px-5 pt-1 pb-5">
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
          <div data-hero-mobile>
            <GitHubActivityCard />
          </div>
          <HeroMobileLaunchers />
        </div>
      </details>

      <div className={studioStyles.projectAnnotation}>
        <SectionNote>
          Things I’m
          <br />
          building
        </SectionNote>
      </div>
      <section
        id="projects"
        className="page-section home-content-section scroll-mt-24"
      >
        <GlassSurface />
        <div className="section-bar home-section-heading">
          <h2 className="section-title">
            {settings.homepageProjectsTitle ?? "Projects"}
          </h2>
          <span className="mono-note">
            {(
              settings.homepageProjectsDescription ??
              "Selected work with product screenshots and deployment proof."
            ).replace(
              "Selected work with product screenshots and deployment proof.",
              "Selected projects, shipped.",
            )}
          </span>
        </div>
        <PortfolioProjectGrid projects={projects} description="" listing />
        <div className="screen-line-top flex justify-center p-4">
          <Link
            href="/projects"
            className="site-glass-card border-border/60 text-foreground hover:bg-foreground/5 relative isolate inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <GlassSurface />
            View all projects
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <div
        className={`${studioStyles.projectAnnotation} ${studioStyles.annotationLeft}`}
      >
        <SectionNote>
          Where I’ve
          <br />
          been
        </SectionNote>
      </div>
      <section
        id="experience"
        className="page-section home-content-section scroll-mt-24"
      >
        <GlassSurface />
        <div className="section-bar home-section-heading">
          <h2 className="section-title">Experience</h2>
        </div>
        <WorkExperience
          experiences={settings.workExperience ?? experiences}
          className="*:screen-line-bottom"
        />
      </section>

      <div className={studioStyles.projectAnnotation}>
        <SectionNote>
          Notes I’m
          <br />
          sharing
        </SectionNote>
      </div>
      <section
        id="writing"
        className="page-section home-content-section scroll-mt-24"
      >
        <GlassSurface />
        <div className="section-bar home-section-heading">
          <h2 className="section-title">
            {normalizeHomepageWritingTitle(settings.homepageBlogTitle)}
          </h2>
          <span className="mono-note">
            {(
              settings.homepageBlogDescription ??
              "Notes on AI agents, product engineering, and systems thinking."
            ).replace(
              "Notes on AI agents, product engineering, and systems thinking.",
              "Notes on AI, engineering, and systems.",
            )}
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
                  <span className="list-row-title no-underline">
                    {post.frontmatter.title}
                  </span>
                </div>
                <span className="list-row-meta">{formatReadMeta(post)}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="screen-line-top flex justify-center p-4">
          <Link
            href="/writing"
            className="site-glass-card border-border/60 text-foreground hover:bg-foreground/5 relative isolate inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <GlassSurface />
            All posts
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
