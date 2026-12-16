import "server-only";
import { cache } from "react";
import matter from "gray-matter";
import { normalizeArticleMarkdown } from "@/lib/article-content";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { componentBadgeFor, componentOrder, componentTitles } from "@/lib/component-showcase";
import { componentAccessibility } from "@/lib/component-accessibility";
import componentApi from "@/lib/component-api.json";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { isPagePathVisible, isPublicLinkVisible } from "@/lib/public-page-visibility";
import { getPublicPosts } from "@/lib/public-posts";
import { getPublicProjects } from "@/lib/public-projects";
import { projectDetail } from "@/lib/project-details";
import { getPublicApps } from "@/lib/public-apps";
import { getPublicPages } from "@/lib/public-pages";
import { getPublicSkills } from "@/lib/public-skills";
import { getAchievements, getPublicActivities, getPublicChallenges, getPublicTracks } from "@/lib/public-journey";
import { SITE_URL } from "@/lib/site-url";
import { contactFormUrl } from "@/lib/contact-form-url";

export interface AgentPage {
  path: string;
  title: string;
  description?: string;
  date?: string;
  tags?: string[];
  markdown: string;
  data?: Record<string, unknown>;
}

function join(parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join("\n\n");
}

function field(label: string, value?: string) {
  return value ? `- **${label}:** ${value}` : "";
}

function list(items: string[] = []) {
  return items.filter(Boolean).map((item) => `- ${item}`).join("\n");
}

function section(title: string, body: string) {
  return body ? `## ${title}\n\n${body}` : "";
}

function href(url?: string) {
  if (!url || /[\s()]/.test(url)) return undefined;
  try {
    const parsed = new URL(url, SITE_URL);
    if (!["https:", "http:", "mailto:"].includes(parsed.protocol) || parsed.username || parsed.password) return undefined;
    if (/^\/(?:api\/)?admin(?:\/|$)/i.test(parsed.pathname)) return undefined;
    return parsed.href;
  } catch {
    return undefined;
  }
}

function link(label: string, url?: string) {
  const target = href(url);
  return target ? `[${label.replace(/[\[\]]/g, "")}](${target})` : label;
}

function index(title: string, path: string, entries: AgentPage[], description?: string): AgentPage {
  return {
    path, title, description,
    markdown: join([description, list(entries.map((entry) =>
      `${link(entry.title, entry.path)}${entry.description ? ` — ${entry.description}` : ""}`,
    ))]),
  };
}

function markdownBody(value: string, sourceUrl?: string) {
  // Local files can have metadata and comments that do not appear on the page.
  let content = value;
  try {
    content = matter(value).content;
  } catch {
    // A plain Markdown page may begin with a rule followed by non-YAML text.
  }
  return normalizeArticleMarkdown(content)
    .split(/(```[\s\S]*?```|~~~[\s\S]*?~~~)/g)
    .map((part, index) => {
      if (index % 2) return part;
      const visible = part.replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}/g, "");
      if (!sourceUrl) return visible;
      return visible.replace(/\]\(([^\s)#]+)(?=[ )])/g, (match, target: string) => {
        if (/^[\w+.-]+:|^\/\//.test(target)) return match;
        try {
          const resolved = href(new URL(target, sourceUrl).href);
          return resolved ? `](${resolved}` : match;
        } catch {
          return match;
        }
      });
    })
    .join("")
    .trim();
}

function tags(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : undefined;
}

function optionalText(value: unknown) {
  return typeof value === "string" && value ? value : undefined;
}

export const getAgentPages = cache(async (): Promise<AgentPage[]> => {
  const [settings, projects, posts, apps, custom, skills, tracks, activities, challenges, achievements] = await Promise.all([
    getPublicSiteSettings(), getPublicProjects(), getPublicPosts(), getPublicApps(), getPublicPages(), getPublicSkills(),
    getPublicTracks(), getPublicActivities(), getPublicChallenges(), getAchievements(),
  ]);
  const isVisible = (path: string) => /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/.test(path)
    && !/^\/(?:admin|api)(?:\/|$)/.test(path)
    && isPagePathVisible(path, settings.hiddenPages);
  const visibleLink = (url?: string) => {
    const safe = href(url);
    return safe && isPublicLinkVisible(safe, settings.hiddenPages ?? []) ? safe : undefined;
  };
  const social = (settings.socialLinks ?? defaultSiteSettings.socialLinks ?? [])
    .flatMap(({ label, handle, href: url }) => {
      const target = visibleLink(url);
      return target ? [{ label, handle, url: target }] : [];
    });
  const about = settings.aboutDescription ?? defaultSiteSettings.aboutDescription;
  const name = settings.siteTitle;
  const profile = {
    name,
    title: settings.profileRole ?? defaultSiteSettings.profileRole,
    tagline: settings.profileTagline ?? defaultSiteSettings.profileTagline,
    bio: settings.profileBio ?? defaultSiteSettings.profileBio,
    location: settings.profileLocation ?? defaultSiteSettings.profileLocation,
    focus: settings.profileFocus ?? defaultSiteSettings.profileFocus,
    availability: settings.profileAvailability ?? defaultSiteSettings.profileAvailability,
    image: visibleLink(settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl),
    social,
    ...(isVisible("/contact") ? { email: settings.contactEmail } : {}),
  };
  const projectEntries: AgentPage[] = projects.flatMap((project) => {
    const slug = project.slug;
    if (!slug || !isVisible(`/projects/${slug}`)) return [];
    const technologies = project.technologies.map((tech) => tech.name);
    const detail = projectDetail(project);
    const source = visibleLink(project.githubUrl);
    const demo = visibleLink(project.link);
    return [{
      path: `/projects/${slug}`, title: detail?.heading ?? project.title, description: detail?.description ?? project.description,
      date: project.date || undefined, tags: technologies,
      data: { slug, overview: project.overview, source, demo, technologies, updatedAt: project.updatedAt },
      markdown: join([
        detail?.description ?? project.description, project.overview,
        section("Features", list(project.features)),
        section("Process", list(project.process)),
        section("Challenges", list(project.challenges)),
        section("Learnings", list(project.learnings)),
        section("Technologies", list(technologies)),
        section("Design tools", list(project.designTools?.map(({ name: tool }) => tool))),
        section("Development tools", list(project.developmentTools?.map(({ name: tool }) => tool))),
        project.deployment && section("Deployment", link(project.deployment.platform, visibleLink(project.deployment.url))),
        source && link("Source code", source), demo && link("Project website", demo),
      ]),
    }];
  });
  const postEntries: AgentPage[] = posts.filter((post) => isVisible(`/writing/${post.slug}`)).map((post) => ({
    path: `/writing/${post.slug}`,
    title: post.frontmatter.title || post.slug,
    description: optionalText(post.frontmatter.description),
    date: optionalText(post.frontmatter.date),
    tags: tags(post.frontmatter.tags),
    markdown: markdownBody(post.content),
    data: {
      slug: post.slug,
      author: optionalText(post.frontmatter.author),
      updatedAt: optionalText(post.frontmatter.updatedAt),
      category: optionalText(post.frontmatter.category),
      readTime: optionalText(post.frontmatter.readTime),
      image: visibleLink(optionalText(post.frontmatter.image)),
    },
  }));
  const skillEntries: AgentPage[] = skills.filter((skill) => isVisible(`/skills/${skill.slug}`)).map((skill) => ({
    path: `/skills/${skill.slug}`, title: skill.title, description: skill.description,
    markdown: join([
      skill.description,
      skill.installCommand && section("Install", `~~~sh\n${skill.installCommand}\n~~~`),
      visibleLink(skill.sourceUrl) && link("Source", skill.sourceUrl),
      markdownBody(skill.markdown, visibleLink(skill.sourceUrl)),
    ]),
  }));
  const appEntries: AgentPage[] = [];
  const appDetailEntries: AgentPage[] = [];
  for (const app of apps) {
    const path = `/apps/${app.slug}`;
    if (!isVisible(path)) continue;
    const details = app.pages.filter((page) => isVisible(`${path}/${page.slug}`)).map((page) => ({
      path: `${path}/${page.slug}`, title: page.title, description: page.description,
      date: page.updatedAt, markdown: join([page.description, markdownBody(page.content)]),
    }));
    appEntries.push({
      path, title: app.title, description: app.description, date: app.updatedAt, tags: app.technologies,
      markdown: join([
        app.tagline, app.description, markdownBody(app.content),
        field("Category", app.category), field("Platform", app.platform),
        section("Technologies", list(app.technologies)),
        visibleLink(app.launchUrl) && link("Open app", app.launchUrl),
        visibleLink(app.sourceUrl) && link("Source code", app.sourceUrl),
        section("App pages", list(details.map((page) => link(page.title, page.path)))),
      ]),
    });
    appDetailEntries.push(...details);
  }
  const activityEntries: AgentPage[] = activities.filter((activity) => !activity.blogSlug && isVisible(`/journey/activity/${activity.slug}`)).map((activity) => ({
    path: `/journey/activity/${activity.slug}`, title: activity.title, description: activity.description,
    date: activity.date, tags: [...activity.tags, ...activity.technologies],
    markdown: join([
      activity.description, field("Type", activity.type), field("Status", activity.completion),
      markdownBody(activity.content),
      section("References", list(activity.references.filter(({ url }) => visibleLink(url)).map(({ title, url }) => link(title, url)))),
      section("Attachments", list(activity.attachments.filter(({ url }) => visibleLink(url)).map(({ title, url }) => link(title, url)))),
      visibleLink(activity.githubUrl) && link("Source code", activity.githubUrl),
      visibleLink(activity.demoUrl) && link("Demo", activity.demoUrl),
    ]),
  }));
  const activityLinks = new Map(activityEntries.map((entry) => [entry.path.split("/").at(-1)!, entry.path]));
  for (const activity of activities) {
    if (activity.blogSlug && postEntries.some((post) => post.path === `/writing/${activity.blogSlug}`)) {
      activityLinks.set(activity.slug, `/writing/${activity.blogSlug}`);
    }
  }
  const trackEntries = tracks.filter((track) => isVisible(`/journey/${track.slug}`)).map((track) => ({
    path: `/journey/${track.slug}`, title: track.title, description: track.description,
    date: track.startDate, tags: track.technologies,
    markdown: join([
      track.description, field("Status", track.status),
      section("Milestones", list(track.milestones.map((milestone) =>
        `${link(milestone.title, milestone.activitySlug && activityLinks.get(milestone.activitySlug))}${milestone.completedAt ? ` — ${milestone.completedAt}` : ""}`,
      ))),
      section("Activities", list(activities.filter((activity) => activity.trackSlugs.includes(track.slug))
        .map((activity) => link(activity.title, activityLinks.get(activity.slug))))),
    ]),
  }));
  const componentDescription = "Live previews and code examples for the micro-interactions and components built for this portfolio.";
  const featuredName = settings.featuredProjectName ?? defaultSiteSettings.featuredProjectName;
  const featuredUrl = settings.featuredProjectUrl ?? defaultSiteSettings.featuredProjectUrl;
  const featuredDescription = settings.featuredProjectDescription ?? defaultSiteSettings.featuredProjectDescription;
  const hiddenComponents = new Set(settings.componentShowcase?.hidden);
  const components = componentOrder("list", settings.componentShowcase).filter((id) => !hiddenComponents.has(id));
  const componentDocs = components.map((id) => {
    const api = componentApi[id];
    const props = api.props.map((prop) => `${prop.name}: ${prop.type}${prop.default !== "—" ? ` (default: ${prop.default})` : ""}`);
    return join([`### ${link(componentTitles[id], `/components/${id}`)}`, field("Badge", componentBadgeFor(id, settings.componentShowcase)?.label), componentAccessibility[id], list(props)]);
  }).join("\n\n");
  const contactDescription = "Reach out for software engineering roles, AI product work, referrals, or just to talk through an interesting system problem.";
  const challengeBody = challenges.map((challenge) => join([
    `### ${challenge.title}`, challenge.description, field("Category", challenge.category), field("Completed", challenge.completedAt),
    visibleLink(challenge.evidenceUrl) && link("Evidence", challenge.evidenceUrl),
  ])).join("\n\n");

  const entries: AgentPage[] = [
    {
      path: "/", title: name, description: settings.siteDescription, data: profile,
      markdown: join([
        profile.tagline, profile.bio, field("Role", profile.title), field("Location", profile.location),
        field("Focus", profile.focus), field("Availability", profile.availability),
        featuredName && field("Building", link(
          featuredName === "Context-OS" ? "TrueMemory" : featuredName,
          visibleLink(featuredUrl === "https://github.com/AmanSagar0607/Context-OS" ? "https://github.com/amansagarlabs/TrueMemory" : featuredUrl),
        )),
        featuredDescription,
        section("Stack", list((settings.technologyStack ?? defaultSiteSettings.technologyStack ?? []).map(({ label, items }) => `**${label}:** ${items.join(", ")}`))),
        section(settings.homepageProjectsTitle ?? "Projects", list(projectEntries.map((project) => link(project.title, project.path)))),
        section(settings.homepageBlogTitle ?? "Blog", list(postEntries.slice(0, 4).map((post) => link(post.title, post.path)))),
        section("Experience", (settings.workExperience ?? defaultSiteSettings.workExperience ?? []).map((item) => join([
          `### ${item.companyName}`, ...item.positions.map((position) => join([
            `#### ${position.title}`, field("Period", `${position.employmentPeriod.start} to ${position.employmentPeriod.end ?? "Present"}`),
            field("Employment type", position.employmentType), position.description, list(position.skills),
          ])),
        ])).join("\n\n")),
        section("Socials", list(social.map(({ label, handle, url }) => link(handle || label, url)))),
      ]),
    },
    { path: "/about", title: "About", description: about, markdown: join([about, ...(settings.aboutParagraphs ?? defaultSiteSettings.aboutParagraphs ?? [])]) },
    index("Projects", "/projects", projectEntries, settings.homepageProjectsDescription),
    index("Writing", "/writing", postEntries, settings.homepageBlogDescription),
    index("Apps", "/apps", appEntries),
    index("Skills", "/skills", skillEntries),
    {
      path: "/components", title: "Components", description: componentDescription,
      markdown: join([componentDescription, componentDocs]),
    },
    {
      path: "/contact", title: "Contact", description: contactDescription, data: { email: settings.contactEmail, form: contactFormUrl },
      markdown: join([contactDescription, `Direct email: ${link(settings.contactEmail, `mailto:${settings.contactEmail}`)}`, link("Contact form", contactFormUrl)]),
    },
    {
      path: "/resume", title: `${name} — Résumé`,
      markdown: link("Open the public résumé", "/resume"),
    },
    {
      path: "/journey", title: "Journey", markdown: join([
        section("Tracks", list(trackEntries.map((track) => link(track.title, track.path)))),
        section("Activities", list(activities.map((activity) => link(activity.title, activityLinks.get(activity.slug))))),
        section("Challenges", challengeBody),
      ]),
    },
    {
      path: "/achievements", title: "Achievements", markdown: achievements.map((item) => join([
        `## ${item.title}`, item.description, item.requirement, field("Progress", `${item.current} / ${item.target}`), field("Earned", item.earnedAt),
      ])).join("\n\n"),
    },
    ...projectEntries, ...postEntries, ...appEntries, ...appDetailEntries, ...skillEntries, ...trackEntries, ...activityEntries,
    ...custom.map((page) => ({
      path: `/${page.slug}`, title: page.title, description: page.description,
      date: page.updatedAt, markdown: join([page.description, markdownBody(page.content)]),
    })),
  ];
  const seen = new Set<string>();
  return entries.filter(({ path }) => {
    if (!isVisible(path) || seen.has(path)) return false;
    seen.add(path);
    return true;
  });
});
