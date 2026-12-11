import { FluidGradientText } from "@/components/fluid-gradient-text";
import { BackToTop } from "@/components/back-to-top";
import { FooterUpdatedDate } from "@/components/footer-updated-date";
import { getPublicPosts } from "@/lib/public-posts";
import { contentModifiedDate } from "@/lib/content-dates";
import { latestContentDate } from "@/lib/content-dates";
import { getCmsPublicContent } from "@/lib/cms-public-content";
import { getPublicProjects } from "@/lib/public-projects";
import { getPublicActivities } from "@/lib/public-journey";

export const Footer = async () => {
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
  <footer className="view-container mt-auto animate-slide-in px-0 pb-8 pt-0">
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
    <BackToTop />
  </footer>
  );
};
