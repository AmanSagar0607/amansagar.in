import { publicEmail } from "@/lib/public-email";
import Link from "next/link";
import { LocalTime } from "@/components/current-activity";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { defaultActivity } from "@/lib/current-activity";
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
import styles from "./footer.module.css";
import { SunflowerField } from "./sunflower-field";

export const Footer = async ({ links, visibility }: { links: { label: string; href: string }[]; visibility?: FooterVisibility }) => {
  const settings = await getPublicSiteSettings();
  const activity = settings.activity ?? defaultActivity;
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
    <footer className={`site-footer view-container mt-auto animate-slide-in px-0 pt-0 pb-0 ${styles.footer}`}>
      <div className="page-shell pt-8">
        <FooterDetailsVisibility settings={visibility}><SiteColophon links={links} /></FooterDetailsVisibility>
      </div>
      <div className="page-shell">
        <section id="socials" className={styles.contact} aria-labelledby="footer-contact-title">
          <div className={styles.intro}>
            <h2 id="footer-contact-title">Say hello</h2>
            <Link href={`mailto:${publicEmail}`} className="link-underline">{publicEmail}</Link>
          </div>
          <nav aria-label="Social profiles" className={styles.profiles}>
            {links.filter(({ href }) => !href.toLowerCase().startsWith("mailto:")).map(({ label, href }) => (
              <Link key={href} href={href} target="_blank" rel="noopener noreferrer" className="link-underline">{label}</Link>
            ))}
          </nav>
        </section>
      </div>
      <div className="screen-line-top footer-meta">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><FooterUpdatedDate date={date} />{activity.clock && <span className="whitespace-nowrap"><LocalTime timezone={activity.timezone} /></span>}</div>
        <p>&copy; {new Date().getFullYear()} Aman Sagar</p>
      </div>
      <div id="mobile-visitors" data-hero-mobile className="px-4" />
      <SunflowerField />
    </footer>
  );
};
