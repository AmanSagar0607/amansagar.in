import { FluidGradientText } from "@/components/fluid-gradient-text";
import { FooterUpdatedDate } from "@/components/footer-updated-date";
import { SiteColophon } from "@/components/site-colophon";
import { FooterDetailsVisibility } from "@/components/footer-details-visibility";
import type { FooterVisibility } from "@/lib/footer-visibility";
import { getPublicPosts } from "@/lib/public-posts";
import { contentModifiedDate } from "@/lib/content-dates";
import { latestContentDate } from "@/lib/content-dates";
import { getCmsPublicContent } from "@/lib/cms-public-content";
import { getPublicProjects } from "@/lib/public-projects";
import { getPublicActivities } from "@/lib/public-journey";

export const Footer = async ({ links, visibility }: { links: { label: string; href: string }[]; visibility?: FooterVisibility }) => {
  const cms = await getCmsPublicContent();
  const date = cms ? await cms.lastUpdatedAt() : await (async () => {
    const [posts, projects, activities] = await Promise.all([getPublicPosts(), getPublicProjects(), getPublicActivities()]);
    return latestContentDate([
      ...posts.map((post) => contentModifiedDate(post.frontmatter.date, post.frontmatter.updatedAt)),
      ...projects.map((project) => contentModifiedDate(project.date, project.updatedAt)),
      ...activities.map((activity) => contentModifiedDate(activity.date, activity.updatedAt)),
    ]);
  })();
  return (
    <footer className="site-footer view-container mt-auto animate-slide-in px-0 pt-0 pb-[calc(6rem+env(safe-area-inset-bottom))] xl:pb-8">
      <div className="page-shell">
        <div aria-hidden="true" className="stripe-divider border-t border-line" />
        <FooterDetailsVisibility settings={visibility}><SiteColophon links={links} /></FooterDetailsVisibility>
      </div>
      <div className="site-wordmark-section" aria-hidden>
        <div className="site-wordmark-wrap">
          <FluidGradientText
            text="Aman Sagar"
            svgViewBoxWidth={1400}
            svgViewBoxHeight={340}
          />
        </div>
      </div>
      <div className="screen-line-top footer-meta">
        <FooterUpdatedDate date={date} />
        <p>&copy; {new Date().getFullYear()} Aman Sagar</p>
      </div>
    </footer>
  );
};
