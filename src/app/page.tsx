import GitHubActivity, { type Contribution } from "@/components/ui/rare-github-activity";
import { HeroMobileLaunchers, HeroPlayground } from "@/components/hero-playground";
import { HomePhotoDisplays } from "@/components/ui/home-photo-displays";
import { AgentReadable } from "@/components/agent-readable";
import { agentAction } from "@/lib/agent-action";
import { Suspense } from "react";
import { ActivityAvatar, PlaybackProvider, Listening, LocalTime, SharedPlaylist } from "@/components/current-activity";
import { defaultActivity } from "@/lib/current-activity";
import { LatestXPost } from "@/components/ui/twitter-post-card";
import { defaultNotepad } from "@/lib/notepad";
import { PortfolioBanner } from "@/components/portfolio-banner";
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
import { GitHubContributions } from "@/components/github-contributions";
import { GitHubActivityCard } from "@/components/github-activity-card";
import { SectionNote } from "@/components/section-note";
import { GitHubContributionsFallback } from "@/components/github-contributions";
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
import { isPagePathVisible, isPublicPageVisible } from "@/lib/public-page-visibility";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { SITE_URL } from "@/lib/site-url";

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
  const gallery = settings.photoGallery?.folders
    .find((folder) => folder.id === settings.photoGallery?.activeFolder)
    ?.photos.filter((photo) => photo.visible)
    .map(({ id, url, alt }) => ({ id, url, alt })) ?? [];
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
    ? getCachedContributions(githubUsername).catch(() => [])
    : null;
  const activity = settings.activity ?? defaultActivity;
  const notepad = settings.notepad ?? defaultNotepad;
  const featuredName = settings.featuredProjectName ?? defaultSiteSettings.featuredProjectName;
  const featuredUrl = settings.featuredProjectUrl ?? defaultSiteSettings.featuredProjectUrl!;
  const featuredDescription = settings.featuredProjectDescription ?? defaultSiteSettings.featuredProjectDescription;
  const tagline = settings.profileTagline ?? defaultSiteSettings.profileTagline ?? "";
  const bio = {
    name: settings.siteTitle,
    avatar: settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp",
    description: settings.profileBio ?? defaultSiteSettings.profileBio ?? "",
  };

  return (
    <PlaybackProvider live={activity.music === "live" || activity.music === "apple-live"}
      refreshInterval={activity.music === "apple-live" ? 5000 : undefined}>
    <HeroPlayground bio={bio} latestPost={<LatestXPost name={bio.name} avatar={bio.avatar} />} gallery={gallery} notepad={notepad.enabled ? notepad : undefined} music={<Listening activity={activity} />} playlist={<SharedPlaylist url={activity.playlistUrl} tracks={activity.playlistTracks} />} activity={contributions && <Suspense fallback={<p>Loading contributions…</p>}><HeroGitHubActivity data={contributions} username={githubUsername} /></Suspense>}><main className="page-shell home-page">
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
          compact
          avatarAction={<ActivityAvatar activity={activity} />}
          name={settings.siteTitle}
          showIllustration={false}
          tagline={tagline}
          avatarSrc={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp"}
          status={settings.profileStatus}
          siteLabel={new URL(SITE_URL).hostname.replace(/^www\./, "")}
          headingAs="h1"
          interactive
          profileTrigger="bio"
        >
          <p>{settings.profileBio ?? defaultSiteSettings.profileBio}</p>
        </PortfolioBanner>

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

            {isPagePathVisible("/skills", settings.hiddenPages) && (
              <p className="text-sm"><span className="text-muted-foreground">Pinned · </span><Link href="/skills/aman-resume-skills" className="link-underline">My resume skills and project guide</Link></p>
            )}
            <div className="profile-detail-grid">
              {details.map((item) => {
                const Icon = item.icon;
                const content = (
                  <>
                    <span className="profile-detail-icon" aria-hidden="true">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="sr-only">{item.label}: </span>
                    <span className="profile-detail-value">{item.value}{item.label === "Location" && activity.clock && <LocalTime timezone={activity.timezone} />}</span>
                    {item.href ? <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> : null}
                  </>
                );

                return item.href ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    {...agentAction(item.label === "Email" ? "send-email" : "open-profile", item.label, { href: item.href })}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    className="profile-detail-row"
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    {content}
                  </Link>
                ) : (
                  <div key={item.label} className="profile-detail-row">
                    {content}
                  </div>
                );
              })}
            </div>

            {github && (
              <GitHubActivityCard profileUrl={github.href} />
            )}
          </div>
        </div>
      </AgentReadable>

      <HeroMobileLaunchers />
      <HomePhotoDisplays gallery={settings.photoGallery} />

      {contributions && github && (
        <section id="github-activity" aria-labelledby="github-activity-title" className="page-section home-content-section scroll-mt-24">
          <div className="section-bar home-section-heading">
            <h2 id="github-activity-title" className="section-title">GitHub Activity</h2>
          </div>
          <div className="min-w-0 rounded-2xl border border-border bg-card px-3 py-2 sm:px-4">
            <Suspense fallback={<GitHubContributionsFallback />}>
              <GitHubContributions contributions={contributions} githubProfileUrl={github.href} />
            </Suspense>
          </div>
        </section>
      )}

      <section id="stack" className="page-section home-content-section scroll-mt-24">
        <SectionNote>Tools behind<br />the work</SectionNote>
        <div className="section-bar home-section-heading">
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

      <section id="projects" className="page-section home-content-section scroll-mt-24">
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

      <section id="writing" className="page-section home-content-section scroll-mt-24">
        <div className="section-bar home-section-heading">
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
              href={`/writing/${post.slug}`}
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
            href="/writing"
            className="bg-primary text-primary-foreground inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
          >
            All posts
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section id="experience" className="page-section home-content-section scroll-mt-24">
        <div className="section-bar home-section-heading">
          <h2 className="section-title">Experience</h2>
        </div>
        <WorkExperience
          experiences={settings.workExperience ?? experiences}
          className="*:screen-line-bottom"
        />
      </section>

      <section id="socials" className="page-section home-content-section scroll-mt-24">
        <div className="section-bar home-section-heading">
          <h2 className="section-title">Socials</h2>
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
    </main></HeroPlayground>
    </PlaybackProvider>
  );
}

async function HeroGitHubActivity({ data, username }: { data: ReturnType<typeof getCachedContributions>; username?: string }) {
  const entries = await data.catch(() => []);
  const contributions: Contribution[] = entries.flatMap(({ date, count, level }) =>
    level >= 0 && level <= 4 ? [{ date, count, level: level as Contribution["level"] }] : [],
  );
  return contributions.length ? <GitHubActivity username={username} contributions={contributions} months={4} /> : <p>GitHub activity is unavailable.</p>;
}
