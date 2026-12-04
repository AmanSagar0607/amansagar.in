import { FluidGradientText } from "@/components/fluid-gradient-text";
import { FooterUpdatedDate } from "@/components/footer-updated-date";
import { getPublicPosts } from "@/lib/public-posts";
import { contentModifiedDate } from "@/lib/content-dates";

export const Footer = async () => {
  const dates: Record<string, string> = {};
  for (const post of await getPublicPosts()) {
    const date = contentModifiedDate(post.frontmatter.date, post.frontmatter.updatedAt);
    if (date) dates[`/blog/${post.slug}`] = date;
  }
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
      <FooterUpdatedDate dates={dates} />
      <p>&copy; {new Date().getFullYear()} Aman Sagar</p>
    </div>
  </footer>
  );
};
