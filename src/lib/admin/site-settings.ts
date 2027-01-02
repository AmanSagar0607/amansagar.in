import { defaultZappaSharingUrl, normalizeZappaSharingUrl } from "@/lib/zappa-sharing";
import { validateActivity, type Activity } from "@/lib/current-activity";
import { profileStatusLabels, type ProfileStatus } from "@/lib/profile-status";
import { defaultSponsorSettings, validateSponsorSettings, type SponsorSettings } from "@/lib/sponsors";
import { validateFooterVisibility, type FooterVisibility } from "@/lib/footer-visibility";
import { validateFooterWorm, type FooterWorm } from "@/lib/footer-worm";

import { validateComponentShowcase, type ComponentShowcaseSettings } from "@/lib/component-showcase";
import { validateSkills, type ManagedSkill } from "@/lib/skill-validation";
import { validatePhotoGallery, type PhotoGallery } from "@/lib/photo-gallery";
import { validateNotepad, type NotepadSettings } from "@/lib/notepad";
import { validateFeaturedXPost, type XPost } from "@/lib/x-post";
import { validateStories, type AdminStory } from "@/lib/stories";

export const contentWidth = { min: 480, max: 1120, default: 600 } as const;

import type { SiteDesign } from "@/lib/site-design";
import { validateWinterTheme, type WinterTheme } from "@/lib/winter-theme";
import { validateWidgetOrder, validateWidgetLayout, type WidgetId, type WidgetLayout } from "@/lib/hero-widgets";

export interface SiteSettings {
  showBackLink?: boolean;
  winterTheme?: WinterTheme;
  siteDesign?: SiteDesign;
  stories?: AdminStory[];
  studioRole?: string;
  studioIntro?: string;
  studioBuilding?: string;
  /** Shows "open to work" in the introduction. On unless it is switched off. */
  openToWork?: boolean;
  /** Typed in by hand, as X does not share these without a paid key. The card leaves them out when empty. */
  xFollowing?: string;
  xFollowers?: string;
  siteBackground?: "glyph" | "plain" | "gradient" | "arc-bands";
  heroWidgets?: WidgetLayout;
  heroWidgetOrder?: WidgetId[];
  zappaAnalyticsSharingUrl?: string;
  zappaAnalyticsCardStyle?: "custom" | "embed";
  analyticsDays?: 7 | 30 | 60 | 90;
  visitorWindowVisibility?: "hidden" | "desktop" | "mobile" | "all";
  contentWidth?: number;
  siteTitle: string;
  siteDescription: string;
  contactEmail: string;
  profileTagline?: string;
  profileImageUrl?: string;
  profileStatus?: ProfileStatus;
  sponsors?: SponsorSettings;
  footerVisibility?: FooterVisibility;
  footerWorm?: FooterWorm;
  profileRole?: string;
  profileBio?: string;
  profileFocus?: string;
  activity?: Activity;
  profileLocation?: string;
  profileAvailability?: string;
  featuredProjectName?: string;
  featuredProjectUrl?: string;
  featuredProjectDescription?: string;
  resumeUrl?: string;
  resumeVersions?: string[];
  activeResumeId?: string;
  socialLinks?: { label: string; handle: string; href: string }[];
  workExperience?: WorkExperienceRecord[];
  technologyStack?: TechnologyGroup[];
  aboutDescription?: string;
  aboutParagraphs?: string[];
  releaseVersion?: string;
  homepageProjectsTitle?: string;
  homepageProjectsDescription?: string;
  homepageBlogTitle?: string;
  homepageBlogDescription?: string;
  navigationItems?: NavigationItem[];
  hiddenPages?: string[];
  componentShowcase?: ComponentShowcaseSettings;
  skills?: ManagedSkill[];
  photoGallery?: PhotoGallery;
  notepad?: NotepadSettings;
  featuredXPost?: Pick<XPost, "url" | "text">;
}
export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  placement: "primary" | "more";
  desktop: boolean;
  tablet: boolean;
  mobile: boolean;
  external?: boolean;
}
export const manageablePages = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/projects", label: "Projects (including project details)" },
  { path: "/apps", label: "Apps (including app pages)" },
  { path: "/components", label: "Components" },
  { path: "/designs", label: "Designs (including collections)" },
  { path: "/writing", label: "Writing (including articles)" },
  { path: "/skills", label: "Skills (including skill details)" },
  { path: "/journey", label: "Journey (including entries and tracks)" },
  { path: "/achievements", label: "Achievements" },
  { path: "/contact", label: "Contact" },
] as const;
import { defaultWorkExperience, type WorkExperienceRecord, type WorkPosition } from "./work-experience";
import { defaultTechnologyStack, type TechnologyGroup } from "./technology-stack";
export { profileStatusLabels, type ProfileStatus } from "@/lib/profile-status";

export const componentsNavigationItem: NavigationItem = {
  id: "components",
  label: "components",
  href: "/components",
  placement: "primary",
  desktop: true,
  tablet: true,
  mobile: true,
};

const homeNavigationLinks = new Set(["/", "/#stack", "/#experience", "/#socials"]);
const skillsNavigationItem: NavigationItem = {
  id: "skills", label: "skills", href: "/skills", placement: "more",
  desktop: true, tablet: true, mobile: true,
};

export function normalizeNavigationItems(items: readonly NavigationItem[]): NavigationItem[] {
  const isComponentsLink = (item: NavigationItem) =>
    item.id === componentsNavigationItem.id || item.href === componentsNavigationItem.href;
  const components = items.find(isComponentsLink);
  const isResume = (item: NavigationItem) => item.id === "resume" || item.href === "/resume";
  const resume = items.find(isResume);
  const ordered = items
    .filter((item) => !homeNavigationLinks.has(item.href) && !isComponentsLink(item) && !isResume(item))
    .map((item): NavigationItem => {
      if (item.href === "/contact") return { ...item, placement: "more" };
      if (item.href === "/blog") return { ...item, href: "/writing", label: /^blog$/i.test(item.label) ? "writing" : item.label };
      return item;
    });
  if (resume) ordered.unshift({ ...resume, placement: "more" });
  const projectsIndex = ordered.findIndex((item) => item.href === "/projects");
  ordered.splice(projectsIndex + 1, 0, {
    ...componentsNavigationItem,
    ...components,
    placement: "primary",
  });
  if (!ordered.some((item) => item.id === "skills" || item.href === "/skills")) {
    const blogIndex = ordered.findIndex((item) => item.href === "/writing");
    ordered.splice(blogIndex < 0 ? ordered.length : blogIndex + 1, 0, skillsNavigationItem);
  }
  return ordered;
}

export function normalizeHomepageWritingTitle(value: unknown) {
  const title = typeof value === "string" ? value.trim() : "";
  return !title || /^blog\.?$/i.test(title) ? "Writing" : title;
}

export const defaultSiteSettings: Readonly<SiteSettings> = {
  zappaAnalyticsSharingUrl: defaultZappaSharingUrl,
  zappaAnalyticsCardStyle: "custom",
  siteTitle: "Aman Sagar",
  siteDescription:
    "Software Engineer from India building TrueMemory, AI agents, RAG pipelines, retrieval systems, and GenAI product infrastructure.",
  contactEmail: "amansagar0307@gmail.com",
  releaseVersion: "1.0.0",
  homepageProjectsTitle: "Projects",
  homepageProjectsDescription: "Selected work with product screenshots and deployment proof.",
  homepageBlogTitle: "Writing",
  homepageBlogDescription: "Notes on AI agents, product engineering, and systems thinking.",
  navigationItems: [
    { id: "projects", label: "projects", href: "/projects", placement: "primary", desktop: true, tablet: true, mobile: true },
    componentsNavigationItem,
    { id: "apps", label: "apps", href: "/apps", placement: "more", desktop: true, tablet: true, mobile: true },
    { id: "blog", label: "writing", href: "/writing", placement: "primary", desktop: true, tablet: true, mobile: true },
    skillsNavigationItem,
    { id: "journey", label: "journey", href: "/journey", placement: "primary", desktop: true, tablet: true, mobile: true },
    { id: "contact", label: "contact", href: "/contact", placement: "more", desktop: true, tablet: true, mobile: true },
    { id: "about", label: "about", href: "/about", placement: "more", desktop: true, tablet: true, mobile: true },
    { id: "achievements", label: "achievements", href: "/achievements", placement: "more", desktop: true, tablet: true, mobile: true },
    { id: "resume", label: "resume", href: "/resume", placement: "more", desktop: true, tablet: true, mobile: true, external: true },
  ],
  hiddenPages: [],
  profileTagline: "Building practical AI systems. Small details matter.",
  profileImageUrl: "/aman-avatar.webp",
  profileStatus: "hidden",
  sponsors: defaultSponsorSettings,
  profileRole: "Software Engineer",
  profileBio: "I build full-stack software with a strong bias toward practical AI systems, retrieval workflows, and interfaces that feel clear and human.",
  profileFocus: "AI systems",
  profileLocation: "India",
  profileAvailability: "Open to product work",
  featuredProjectName: "True Memory",
  featuredProjectUrl: "https://github.com/amansagarlabs/TrueMemory",
  featuredProjectDescription: "Open-source memory and retrieval for AI agents.",
  resumeUrl: "https://drive.google.com/file/d/1flNfObtr9q55WtIA5DJRZLEkj_Trsw7-/view?usp=sharing",
  workExperience: defaultWorkExperience,
  technologyStack: defaultTechnologyStack,
  aboutDescription: "I build software with a strong bias toward useful systems, thoughtful interfaces, and practical engineering choices.",
  aboutParagraphs: [
    "I'm Aman Sagar, a software engineer from India focused on AI agents, retrieval workflows, internal tools, and product-minded full-stack delivery.",
    "The work I enjoy most sits between product and infrastructure: shaping the UI, building the APIs, making the data flow sane, and tightening the details until the whole thing feels reliable.",
    "This redesign shifts my portfolio into a more structured, token-driven visual system inspired by Chanh Dai's component language while keeping my own content, tone, and project story intact.",
  ],
  socialLinks: [
    { label: "GitHub", handle: "@AmanSagar0607", href: "https://github.com/AmanSagar0607" },
    { label: "LinkedIn", handle: "/in/amansagar0607", href: "https://www.linkedin.com/in/amansagar0607/" },
    { label: "X", handle: "@amansagar0607", href: "https://x.com/amansagar0607" },
    { label: "Medium", handle: "@amansagar0607", href: "https://medium.com/@amansagar0607" },
    { label: "Behance", handle: "@amansagar0607", href: "https://behance.net/amansagar0607" },
    { label: "Email", handle: "amansagar0307@gmail.com", href: "mailto:amansagar0307@gmail.com" },
  ],
};
export function validateSiteSettings(input: unknown): SiteSettings {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Settings must be an object.");
  const data = input as Record<string, unknown>;
  if (data.zappaAnalyticsCardStyle !== undefined && data.zappaAnalyticsCardStyle !== "custom" && data.zappaAnalyticsCardStyle !== "embed") throw new Error("Choose custom glass or official Zappa embed for analytics.");

  const width = data.contentWidth;
  if (width !== undefined && (typeof width !== "number" || !Number.isInteger(width) || width < contentWidth.min || width > contentWidth.max)) {
    throw new Error(`Content width must be a whole number from ${contentWidth.min} to ${contentWidth.max} px.`);
  }
  if (data.releaseVersion !== undefined && (typeof data.releaseVersion !== "string" || !/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(data.releaseVersion))) throw new Error("Version must use semantic versioning, such as 1.2.3.");
  if (
    typeof data.siteTitle !== "string" ||
    !data.siteTitle.trim() ||
    data.siteTitle.length > 120
  )
    throw new Error("Site title is required and must be under 120 characters.");
  if (
    typeof data.siteDescription !== "string" ||
    !data.siteDescription.trim() ||
    data.siteDescription.length > 320
  )
    throw new Error(
      "Site description is required and must be under 320 characters.",
    );
  if (
    typeof data.contactEmail !== "string" ||
    data.contactEmail.length > 320 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)
  )
    throw new Error("Enter a valid contact email.");
  for (const key of ["studioRole", "studioIntro", "studioBuilding", "profileTagline", "profileRole", "profileBio", "profileFocus", "profileLocation", "profileAvailability", "featuredProjectName", "featuredProjectDescription", "aboutDescription", "homepageProjectsTitle", "homepageProjectsDescription", "homepageBlogTitle", "homepageBlogDescription"] as const) {
    if (data[key] !== undefined && (typeof data[key] !== "string" || !(data[key] as string).trim() || (data[key] as string).length > 500))
      throw new Error(`Invalid ${key}.`);
  }
  for (const key of ["xFollowing", "xFollowers"] as const) {
    if (data[key] !== undefined && (typeof data[key] !== "string" || (data[key] as string).length > 12)) throw new Error(`Invalid ${key}.`);
  }
  const profileStatus = data.profileStatus === undefined ? "hidden" : data.profileStatus;
  if (typeof profileStatus !== "string" || !Object.hasOwn(profileStatusLabels, profileStatus))
    throw new Error("Invalid profile status.");

  let profileImageUrl = defaultSiteSettings.profileImageUrl;
  if (data.profileImageUrl !== undefined) {
    if (typeof data.profileImageUrl !== "string" || data.profileImageUrl.length > 2048)
      throw new Error("Invalid profile image URL.");
    const imageUrl = data.profileImageUrl.trim();
    if (imageUrl) {
      if (imageUrl.startsWith("/") && !imageUrl.startsWith("//") && !imageUrl.includes("\\")) {
        profileImageUrl = imageUrl;
      } else {
        let parsed: URL;
        try { parsed = new URL(imageUrl); } catch { throw new Error("Enter a root-relative path or HTTPS image URL."); }
        if (parsed.protocol !== "https:" || parsed.username || parsed.password)
          throw new Error("Profile image URL must use HTTPS.");
        profileImageUrl = imageUrl;
      }
    }
  }
  if (data.aboutParagraphs !== undefined && (!Array.isArray(data.aboutParagraphs) || data.aboutParagraphs.length > 20 || data.aboutParagraphs.some((item: unknown) => typeof item !== "string" || !item.trim() || item.length > 5000))) throw new Error("Invalid About paragraphs.");
  if (data.resumeUrl !== undefined) {
    if (typeof data.resumeUrl !== "string" || data.resumeUrl.length > 2048) throw new Error("Invalid resume URL.");
    let resume: URL;
    try { resume = new URL(data.resumeUrl); } catch { throw new Error("Enter a valid resume URL."); }
    if (resume.protocol !== "https:" || resume.username || resume.password) throw new Error("Resume URL must use HTTPS.");
  }
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (data.resumeVersions !== undefined && (!Array.isArray(data.resumeVersions) || data.resumeVersions.length > 100 || data.resumeVersions.some((id: unknown) => typeof id !== "string" || !uuid.test(id)) || new Set(data.resumeVersions).size !== data.resumeVersions.length)) throw new Error("Invalid resume versions.");
  if (data.activeResumeId !== undefined && (typeof data.activeResumeId !== "string" || (data.activeResumeId !== "" && (!uuid.test(data.activeResumeId) || !Array.isArray(data.resumeVersions) || !data.resumeVersions.includes(data.activeResumeId))))) throw new Error("Invalid active resume version.");
  if (data.featuredProjectUrl !== undefined) {
    if (typeof data.featuredProjectUrl !== "string" || data.featuredProjectUrl.length > 2048) throw new Error("Invalid featured project URL.");
    let url: URL;
    try { url = new URL(data.featuredProjectUrl); } catch { throw new Error("Enter a valid featured project URL."); }
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Featured project URL must use HTTPS.");
  }
  let socialLinks = defaultSiteSettings.socialLinks;
  if (data.socialLinks !== undefined) {
    if (!Array.isArray(data.socialLinks) || data.socialLinks.length > 30) throw new Error("Invalid social links.");
    socialLinks = data.socialLinks.map((item: unknown) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Invalid social link.");
      const link = item as Record<string, unknown>;
      if (typeof link.label !== "string" || !link.label.trim() || link.label.length > 80 || typeof link.handle !== "string" || link.handle.length > 160 || typeof link.href !== "string" || link.href.length > 2048) throw new Error("Invalid social link.");
      let url: URL;
      try { url = new URL(link.href); } catch { throw new Error("Enter a valid social link URL."); }
      if (!["https:", "mailto:"].includes(url.protocol) || url.username || url.password) throw new Error("Social links must use HTTPS or email.");
      return { label: link.label.trim(), handle: link.handle.trim(), href: link.href.trim() };
    });
  }
  let workExperience = defaultWorkExperience;
  if (data.workExperience !== undefined) {
    if (!Array.isArray(data.workExperience) || data.workExperience.length > 50) throw new Error("Invalid work experience.");
    workExperience = data.workExperience.map((entry: unknown) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid employer.");
      const employer = entry as Record<string, unknown>;
      if (typeof employer.id !== "string" || !employer.id.trim() || employer.id.length > 100 || typeof employer.companyName !== "string" || !employer.companyName.trim() || employer.companyName.length > 200 || !Array.isArray(employer.positions) || employer.positions.length > 50 || (employer.isCurrentEmployer !== undefined && typeof employer.isCurrentEmployer !== "boolean")) throw new Error("Invalid employer.");
      for (const key of ["companyWebsite", "companyLogo"] as const) {
        const value = employer[key];
        if (value !== undefined && value !== "") {
          if (typeof value !== "string" || value.length > 2048) throw new Error("Invalid employer URL.");
          let url: URL;
          try { url = new URL(value); } catch { throw new Error("Enter a valid employer URL."); }
          if (url.protocol !== "https:" || url.username || url.password) throw new Error("Employer URLs must use HTTPS.");
        }
      }
      const positions = employer.positions.map((entry: unknown) => {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid position.");
        const position = entry as Record<string, unknown>;
        const period = position.employmentPeriod as Record<string, unknown> | undefined;
        const validDate = (value: unknown) => typeof value === "string" && /^(?:(?:0[1-9]|1[0-2])\.)?\d{4}$/.test(value);
        if (typeof position.id !== "string" || !position.id.trim() || position.id.length > 100 || typeof position.title !== "string" || !position.title.trim() || position.title.length > 200 || !period || !validDate(period.start) || (period.end !== undefined && !validDate(period.end)) || (position.employmentType !== undefined && (typeof position.employmentType !== "string" || position.employmentType.length > 100)) || (position.description !== undefined && (typeof position.description !== "string" || position.description.length > 10000)) || (position.skills !== undefined && (!Array.isArray(position.skills) || position.skills.length > 50 || position.skills.some((skill: unknown) => typeof skill !== "string" || skill.length > 100)))) throw new Error("Invalid position.");
        return { id: position.id.trim(), title: position.title.trim(), employmentPeriod: { start: period.start as string, ...(period.end ? { end: period.end as string } : {}) }, ...(typeof position.employmentType === "string" ? { employmentType: position.employmentType } : {}), ...(typeof position.description === "string" ? { description: position.description } : {}), ...(Array.isArray(position.skills) ? { skills: position.skills as string[] } : {}) };
      });
      if (new Set(positions.map((position: WorkPosition) => position.id)).size !== positions.length) throw new Error("Duplicate position identifiers.");
      return { id: employer.id.trim(), companyName: employer.companyName.trim(), ...(typeof employer.companyWebsite === "string" && employer.companyWebsite ? { companyWebsite: employer.companyWebsite } : {}), ...(typeof employer.companyLogo === "string" && employer.companyLogo ? { companyLogo: employer.companyLogo } : {}), ...(employer.isCurrentEmployer === true ? { isCurrentEmployer: true } : {}), positions };
    });
    if (new Set(workExperience.map((employer) => employer.id)).size !== workExperience.length) throw new Error("Duplicate employer identifiers.");
  }
  let technologyStack = defaultTechnologyStack;
  if (data.technologyStack !== undefined) {
    if (!Array.isArray(data.technologyStack) || data.technologyStack.length > 30) throw new Error("Invalid technology stack.");
    technologyStack = data.technologyStack.map((entry: unknown) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid technology group.");
      const group = entry as Record<string, unknown>;
      if (typeof group.label !== "string" || !group.label.trim() || group.label.length > 100 || !Array.isArray(group.items) || group.items.length > 100 || group.items.some((item: unknown) => typeof item !== "string" || !item.trim() || item.length > 100)) throw new Error("Invalid technology group.");
      return { label: group.label.trim(), items: (group.items as string[]).map((item) => item.trim()) };
    });
  }
  let navigationItems = defaultSiteSettings.navigationItems ?? [];
  if (data.navigationItems !== undefined) {
    if (!Array.isArray(data.navigationItems) || data.navigationItems.length > 50)
      throw new Error("Navigation can contain at most 50 links.");
    navigationItems = data.navigationItems.map((entry: unknown) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry))
        throw new Error("Invalid navigation link.");
      const item = entry as Record<string, unknown>;
      if (typeof item.id !== "string" || !/^[a-z0-9-]{1,80}$/.test(item.id) ||
          typeof item.label !== "string" || !item.label.trim() || item.label.length > 60 ||
          typeof item.href !== "string" || !item.href.trim() || item.href.length > 2048 ||
          (item.placement !== "primary" && item.placement !== "more") ||
          typeof item.desktop !== "boolean" || typeof item.tablet !== "boolean" || typeof item.mobile !== "boolean" || (item.external !== undefined && typeof item.external !== "boolean"))
        throw new Error("Invalid navigation link settings.");
      const href = item.href.trim();
      if (href.startsWith("/")) {
        if (href.startsWith("//") || href.includes("\\") || /[\u0000-\u001f]/.test(href))
          throw new Error("Navigation links must use a safe site path.");
      } else {
        let url: URL;
        try { url = new URL(href); } catch { throw new Error("Use a site path or valid HTTPS URL for navigation links."); }
        if (url.protocol !== "https:" && url.protocol !== "mailto:")
          throw new Error("External navigation links must use HTTPS or email.");
      }
      return {
        id: item.id,
        label: item.label.trim(),
        href,
        placement: item.placement,
        desktop: item.desktop,
        tablet: item.tablet,
        mobile: item.mobile,
        ...(item.external === true ? { external: true } : {}),
      } as NavigationItem;
    });
    if (new Set(navigationItems.map((item) => item.id)).size !== navigationItems.length)
      throw new Error("Navigation link identifiers must be unique.");
  }
  let hiddenPages: string[] = [];
  if (data.hiddenPages !== undefined) {
    if (!Array.isArray(data.hiddenPages) || data.hiddenPages.length > manageablePages.length ||
        data.hiddenPages.some((path) => typeof path !== "string" || !manageablePages.some((page) => page.path === (path === "/blog" ? "/writing" : path))))
      throw new Error("Invalid hidden page list.");
    hiddenPages = [...new Set((data.hiddenPages as string[]).map(path => path === "/blog" ? "/writing" : path))];
  }
  return {
    activity: validateActivity(data.activity),
    siteTitle: data.siteTitle.trim(),
    ...(width === undefined ? {} : { contentWidth: width }),
    siteDescription: data.siteDescription.trim(),
    contactEmail: data.contactEmail.trim(),
    releaseVersion: typeof data.releaseVersion === "string" ? data.releaseVersion : defaultSiteSettings.releaseVersion,
    homepageProjectsTitle: typeof data.homepageProjectsTitle === "string" ? data.homepageProjectsTitle.trim() : defaultSiteSettings.homepageProjectsTitle,
    homepageProjectsDescription: typeof data.homepageProjectsDescription === "string" ? data.homepageProjectsDescription.trim() : defaultSiteSettings.homepageProjectsDescription,
    homepageBlogTitle: normalizeHomepageWritingTitle(data.homepageBlogTitle),
    homepageBlogDescription: typeof data.homepageBlogDescription === "string" ? data.homepageBlogDescription.trim() : defaultSiteSettings.homepageBlogDescription,
    profileTagline: typeof data.profileTagline === "string" ? data.profileTagline.trim() : defaultSiteSettings.profileTagline,
    profileImageUrl,
    profileStatus: profileStatus as ProfileStatus,
    sponsors: validateSponsorSettings(data.sponsors),
    footerVisibility: validateFooterVisibility(data.footerVisibility),
    footerWorm: validateFooterWorm(data.footerWorm),
    showBackLink: data.showBackLink !== false,
    winterTheme: validateWinterTheme(data.winterTheme),
    ...(typeof data.studioRole === "string" ? { studioRole: data.studioRole.trim() } : {}),
    ...(typeof data.studioIntro === "string" ? { studioIntro: data.studioIntro.trim() } : {}),
    ...(typeof data.studioBuilding === "string" ? { studioBuilding: data.studioBuilding.trim() } : {}),
    ...(typeof data.xFollowing === "string" ? { xFollowing: data.xFollowing.trim() } : {}),
    ...(typeof data.xFollowers === "string" ? { xFollowers: data.xFollowers.trim() } : {}),
    ...(typeof data.openToWork === "boolean" ? { openToWork: data.openToWork } : {}),
    siteDesign: data.siteDesign === "classic" ? "classic" : "studio",
    siteBackground: data.siteBackground === "arc-bands" || data.siteBackground === "plain" || data.siteBackground === "gradient" ? data.siteBackground : "glyph",
    profileRole: typeof data.profileRole === "string" ? data.profileRole.trim() : defaultSiteSettings.profileRole,
    profileBio: typeof data.profileBio === "string" ? data.profileBio.trim() : defaultSiteSettings.profileBio,
    profileFocus: typeof data.profileFocus === "string" ? data.profileFocus.trim() : defaultSiteSettings.profileFocus,
    profileLocation: typeof data.profileLocation === "string" ? data.profileLocation.trim() : defaultSiteSettings.profileLocation,
    profileAvailability: typeof data.profileAvailability === "string" ? data.profileAvailability.trim() : defaultSiteSettings.profileAvailability,
    featuredProjectName: typeof data.featuredProjectName === "string" ? data.featuredProjectName.trim() : defaultSiteSettings.featuredProjectName,
    featuredProjectUrl: typeof data.featuredProjectUrl === "string" ? data.featuredProjectUrl.trim() : defaultSiteSettings.featuredProjectUrl,
    featuredProjectDescription: typeof data.featuredProjectDescription === "string" ? data.featuredProjectDescription.trim() : defaultSiteSettings.featuredProjectDescription,
    resumeUrl: typeof data.resumeUrl === "string" ? data.resumeUrl.trim() : defaultSiteSettings.resumeUrl,
    resumeVersions: Array.isArray(data.resumeVersions) ? data.resumeVersions as string[] : [],
    activeResumeId: typeof data.activeResumeId === "string" ? data.activeResumeId : "",
    socialLinks,
    workExperience,
    technologyStack,
    aboutDescription: typeof data.aboutDescription === "string" ? data.aboutDescription.trim() : defaultSiteSettings.aboutDescription,
    aboutParagraphs: Array.isArray(data.aboutParagraphs) ? (data.aboutParagraphs as string[]).map((item) => item.trim()) : defaultSiteSettings.aboutParagraphs,
    navigationItems,
    hiddenPages,
    componentShowcase: validateComponentShowcase(data.componentShowcase),
    ...(data.skills === undefined ? {} : { skills: validateSkills(data.skills) }),
    ...(data.photoGallery === undefined ? {} : { photoGallery: validatePhotoGallery(data.photoGallery) }),
    notepad: validateNotepad(data.notepad),
    ...(data.stories === undefined ? {} : { stories: validateStories(data.stories) }),
    heroWidgets: validateWidgetLayout(data.heroWidgets),
    heroWidgetOrder: validateWidgetOrder(data.heroWidgetOrder),
    zappaAnalyticsCardStyle: data.zappaAnalyticsCardStyle === "embed" ? "embed" : "custom",
    zappaAnalyticsSharingUrl: data.zappaAnalyticsSharingUrl === undefined ? defaultZappaSharingUrl : normalizeZappaSharingUrl(data.zappaAnalyticsSharingUrl),
    analyticsDays: data.analyticsDays === 7 ? 7 : 30,
    visitorWindowVisibility: data.visitorWindowVisibility === "desktop" || data.visitorWindowVisibility === "mobile" || data.visitorWindowVisibility === "all" ? data.visitorWindowVisibility : "hidden",
    featuredXPost: validateFeaturedXPost(data.featuredXPost),
  };
}
