import "server-only";
import { cache } from "react";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { componentOrder, componentTitles } from "@/lib/component-showcase";
import { thumbnailSizes, type ThumbnailId } from "@/lib/component-thumbnails";
import { getDesignItems } from "@/lib/design-collections";
import { getRepoStars } from "@/lib/github-stars";
import { getMediaSize } from "@/lib/media-size";
import { defaultNotepad } from "@/lib/notepad";
import { isVideoUrl, newestFirst, videoPoster, type GalleryPhoto } from "@/lib/photo-gallery";
import { projectData } from "@/lib/project-agent-data";
import { getPublicPosts } from "@/lib/public-posts";
import { getPublicProjects } from "@/lib/public-projects";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { studioCopy } from "@/lib/studio-copy";
import { placements, studioProjects } from "@/lib/studio-curation";
import { getVeycadreFilm, veycadre } from "@/lib/veycadre";
import type { WallItem } from "@/lib/work-wall";

export const projectIcons: Record<string, string> = { knockmail: "/project-icons/knockmail.svg", veycadre: "/projects/veycadre/icon.webp", zappa: "/project-icons/zappa.png", truememory: "/project-icons/truememory.svg" };
const yearOf = (date: unknown) => new Date(String(date)).getFullYear() || undefined;

/** Everything the studio pages list, read once per request from the existing content sources. */
export const getStudioContent = cache(async () => {
  const settings = { ...studioCopy, ...defaultSiteSettings, ...(await getPublicSiteSettings()) };
  const visible = (path: string) => isPagePathVisible(path, settings.hiddenPages);
  const [allProjects, allPosts, motion] = await Promise.all([
    getPublicProjects(), getPublicPosts(), visible("/designs") ? getDesignItems("motion") : [],
  ]);
  const placed = allProjects.map((project) => ({ project, placement: placements[project.slug ?? ""] }));
  const stars = new Map(await Promise.all([...allProjects.map(({ githubUrl }) => githubUrl), ...studioProjects.map(({ source }) => source)]
    .map(async (url) => [url, await getRepoStars(url)] as const)));
  const film = await getVeycadreFilm(settings.photoGallery?.veycadreFilm);
  const toItem = ({ project, placement }: (typeof placed)[number]): WallItem => ({
    kind: placement?.tier === "craft" ? "craft" : "products", id: `project-${project.slug}`, title: project.title, text: project.description,
    label: placement?.label, size: placement?.tier === "flagship" ? "flagship" : undefined, building: placement?.building,
    image: placement?.image ?? (project.src || undefined), imageDark: placement?.imageDark, ...(project.slug === veycadre.slug && { video: film.src, poster: film.poster, width: film.width, height: film.height }),
    href: `/projects/${project.slug}`, site: project.link?.startsWith("http") ? project.link : undefined, source: project.githubUrl, agent: projectData(project),
    icon: projectIcons[project.slug ?? ""], stars: stars.get(project.githubUrl), year: yearOf(project.date),
  });
  const extra = visible("/projects") ? studioProjects.filter(({ slug }) => !allProjects.some((project) => project.slug === slug)).map((entry): WallItem => ({
    kind: entry.tier === "craft" ? "craft" : "products", id: `project-${entry.slug}`, title: entry.title, text: entry.text, label: entry.label, building: entry.building,
    image: entry.image, imageDark: entry.imageDark, href: entry.href, site: entry.site, source: entry.source, stars: stars.get(entry.source), year: entry.year,
    icon: projectIcons[entry.slug],
  })) : [];
  const curated = [...placed.filter(({ placement }) => placement).map(toItem), ...extra].sort((a, b) => Number(b.size === "flagship") - Number(a.size === "flagship") || Number(Boolean(b.building)) - Number(Boolean(a.building)));
  const products = curated.filter(({ kind }) => kind === "products");
  const archive = placed.filter(({ placement }) => !placement).map(toItem);
  const writing = [...allPosts]
    .sort((a, b) => Date.parse(String(b.frontmatter.date)) - Date.parse(String(a.frontmatter.date)))
    .map((post): WallItem => ({
      kind: "writing", id: `post-${post.slug}`, title: String(post.frontmatter.title), label: "Article", slug: post.slug,
      text: typeof post.frontmatter.description === "string" ? post.frontmatter.description : undefined, href: `/writing/${post.slug}`,
      image: typeof post.frontmatter.image === "string" ? post.frontmatter.image : undefined, year: yearOf(post.frontmatter.date),
    }));
  const craft = [...curated.filter(({ kind }) => kind === "craft"), ...motion.map((item): WallItem => ({
    kind: "craft", id: `design-${item.motion}`, title: item.title, label: "Interface experiment", href: item.href, motion: item.motion,
  })), ...componentOrder("grid", settings.componentShowcase)
    .filter((id): id is ThumbnailId => id in thumbnailSizes && visible(`/components/${id}`) && !settings.componentShowcase?.hidden.includes(id))
    .map((id): WallItem => {
      const [width, height] = thumbnailSizes[id];
      // Room around it, and below it for the name.
      return { kind: "craft", id: `design-${id}`, title: componentTitles[id], label: "Component", href: `/components/${id}`, component: id, width, height: height * 0.86 + width * 0.25 };
    })];
  const gallery = settings.photoGallery;
  const allPhotos: Omit<GalleryPhoto, "visible">[] = [
    ...(gallery?.showLibrary !== false ? gallery?.folders.find((folder) => folder.id === gallery.activeFolder)?.photos.filter((photo) => photo.visible) ?? [] : []),
    ...(gallery?.showPolaroid !== false && gallery?.polaroid ? [gallery.polaroid] : []),
    ...(gallery?.showFilmStrip !== false ? gallery?.filmStrip?.frames ?? [] : []),
  ];
  const unique = allPhotos.filter((photo, index) => allPhotos.findIndex(({ url }) => url === photo.url) === index);
  const photos = await Promise.all(newestFirst(unique).map(async (photo): Promise<WallItem> => {
    const video = isVideoUrl(photo.url);
    const size = photo.width && photo.height ? { width: photo.width, height: photo.height } : await getMediaSize(photo.url);
    return {
      kind: "photos", id: `photo-${photo.id}`, title: photo.alt, text: photo.note, place: photo.place, tags: photo.tags, pinned: photo.pinned, sound: photo.sound,
      image: video ? videoPoster(photo.url) : photo.url, video: video ? photo.url : undefined, ...size,
    };
  }));
  const notepad = settings.notepad ?? defaultNotepad;
  const note: WallItem | undefined = notepad.enabled && notepad.note ? { kind: "note", id: "notepad", title: notepad.title, text: notepad.note } : undefined;
  return { settings, visible, products, craft, archive, writing, photos, note };
});

/** The most recent year with dated work, for the year link in the header. */
export async function getLatestWorkYear() {
  const { products, craft, writing } = await getStudioContent();
  const years = [...products, ...craft, ...writing].flatMap(({ year }) => year ?? []);
  return years.length ? Math.max(...years) : undefined;
}
