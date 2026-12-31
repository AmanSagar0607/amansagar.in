import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { ActivityAvatar, MusicStatus } from "@/components/current-activity";
import { Contributions } from "@/components/global-playground";
import { handwriting } from "@/components/section-note";
import { WorkExperience, type ExperienceItemType } from "@/components/work-experience";
import { defaultActivity } from "@/lib/current-activity";
import { bookingUrl } from "@/lib/booking";
import { SITE_URL } from "@/lib/site-url";
import { getStudioContent } from "@/lib/studio-content";
import { showGardenWalk } from "@/lib/studio-copy";
import { CopyEmail } from "./copy-email";
import { PlainPage } from "./plain-page";
import { TwoViews } from "./two-views";
import { Reindeer } from "./reindeer";
import { RoleLine } from "./role-line";
import { ViewSplit } from "./view-split";
import { VisitorLine, WidgetButton } from "./studio-widgets";
import { WordPreview } from "./word-preview";

const sentence = (text: string) => /[.!?]$/.test(text) ? text : `${text}.`;

export async function StudioHome({ fallbackExperience }: { fallbackExperience: ExperienceItemType[] }) {
  const { settings, visible, products, craft, archive, writing } = await getStudioContent();
  const activity = settings.activity ?? defaultActivity;
  const experience = settings.workExperience ?? fallbackExperience;
  const employer = experience.find((entry) => entry.isCurrentEmployer);
  const position = employer?.positions[0]?.title;

  const social = (name: string) => settings.socialLinks?.find((link) => link.label.toLowerCase().split(/[^a-z]/)[0] === name);
  const github = social("github")?.href;
  const x = social("x");
  const username = github?.match(/^https:\/\/github\.com\/([a-z\d-]+)\/?$/i)?.[1];
  const building = products.find((project) => project.title.toLowerCase() === settings.featuredProjectName?.toLowerCase());
  const buildingHref = building?.href ?? settings.featuredProjectUrl!;
  const location = settings.profileLocation ?? "India";

  const pages = ([["Home", "/"], ["About", "/about"], ["Projects", "/projects"], ["Writing", "/writing"], ["Designs", "/designs"], ["Components", "/components"], ["Journey", "/journey"], ["Contact", "/contact"]] as [string, string][])
    .filter(([, href]) => visible(href));
  const askChatGpt = `https://chatgpt.com/?q=${encodeURIComponent(`Read ${SITE_URL}/llms.txt and tell me about ${settings.siteTitle} and the projects listed there.`)}`;

  return (
    <ViewSplit plain={<PlainPage settings={settings} pages={pages} projects={[...products, ...craft.filter((item) => item.image), ...archive]} writing={writing} experience={experience} />}>
    <main className="studio-home studio-two home-page" style={{ "--studio-hand": handwriting.style.fontFamily } as CSSProperties}>
      <AgentReadable schema="Person" className="studio-identity" data={{
        id: "about", title: settings.siteTitle, url: "/", description: settings.profileBio,
        fields: {
          Tagline: settings.profileTagline, Building: settings.featuredProjectName, "Project URL": settings.featuredProjectUrl,
          "Project description": settings.featuredProjectDescription, Focus: settings.profileFocus, Current: settings.profileRole,
          Location: location, Availability: settings.profileAvailability,
        },
        structuredData: {
          email: settings.contactEmail, jobTitle: settings.profileRole, image: settings.profileImageUrl,
          sameAs: (settings.socialLinks ?? []).filter(({ href }) => href.startsWith("https://")).map(({ href }) => href),
        },
      }}>
        <h1>
          <WordPreview href="/about" plain card={<div className="studio-pixel"><ActivityAvatar activity={activity} /></div>}>{settings.siteTitle}</WordPreview>
        </h1>
        <RoleLine role={settings.studioRole} />
        <div className="studio-bio">
          <p>{settings.studioIntro}</p>
          {employer && position && <p>{position} at <a href="#experience" className="studio-word">{employer.companyName}</a>.</p>}
          {settings.featuredProjectName && <p>
            Currently building{" "}
            <WordPreview href={buildingHref} card={<PreviewCard image={building?.image} imageDark={building?.imageDark} title={settings.featuredProjectName} text={building?.text ?? settings.featuredProjectDescription} />}>{settings.featuredProjectName}</WordPreview>
            {settings.studioBuilding && <>, {sentence(settings.studioBuilding)}</>}
          </p>}
          <p>
            Based in <WidgetButton id="location" className="studio-word">{location}</WidgetButton>.
          </p>
        </div>
        <ul className="studio-links">
          {visible("/about") && <li><Link href="/about">about me</Link></li>}
          {/* /resume can redirect to Drive, so it requires a document navigation. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <li><a href="/resume">résumé</a></li>
          {github && <li><WordPreview href={github} plain card={username ? <Suspense fallback={<p>Loading contributions…</p>}><Contributions username={username} /></Suspense> : null}>GitHub</WordPreview>
            {showGardenWalk && <Link href="/garden" className="studio-hand studio-hint">psst, it’s a game</Link>}</li>}
          {x && <li><WordPreview href={x.href} plain card={<div className="studio-x">
            {/* eslint-disable-next-line @next/next/no-img-element -- Loaded only when the preview opens. */}
            <img src={settings.profileImageUrl} alt="" />
            <div><strong>{settings.siteTitle}</strong><span>{x.handle}</span><p>{settings.studioRole}</p>
              {settings.featuredProjectName && <p>Building {settings.featuredProjectName}</p>}</div>
          </div>}><span className="studio-scribble">X<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 14C9 3 12 3 10 12s4 9 9-2 7-5 5 3 5 8 13-6" pathLength="1" /></svg></span></WordPreview></li>}
          <li><a href={bookingUrl} target="_blank" rel="noopener noreferrer">book a call</a></li>
          <li className="studio-simple-only"><a href={askChatGpt} target="_blank" rel="noopener noreferrer">ask ChatGPT about me</a></li>
          <li><CopyEmail email={settings.contactEmail} /></li>
          <li className="studio-wide-only"><WidgetButton id="music">music <span className="studio-hand"><MusicStatus quiet /></span></WidgetButton></li>
        </ul>
        <VisitorLine />
      </AgentReadable>
      <TwoViews products={products} craft={craft}>
        {writing.length > 0 && <section className="studio-section">
          <div className="studio-heading"><h2>Writing</h2></div>
          <ul className="studio-posts">
            {writing.slice(0, 4).map((post) => <li key={post.id}><Link href={post.href!}><span>{post.title}</span>{post.year && <span className="studio-row-meta">{post.year}</span>}</Link></li>)}
          </ul>
          {visible("/writing") && <p className="studio-all"><Link href="/writing">All writing</Link></p>}
        </section>}
        <section id="experience" className="studio-experience">
          <h2>Experience</h2>
          <WorkExperience experiences={experience} />
        </section>
      </TwoViews>
      <Reindeer />
    </main>
    </ViewSplit>
  );
}

function PreviewCard({ image, imageDark, title, text }: { image?: string; imageDark?: string; title: string; text?: string }) {
  return (
    <div className="studio-preview">
      {/* eslint-disable-next-line @next/next/no-img-element -- Loaded only when the preview opens. */}
      {image && <img src={image} alt="" className={imageDark && "studio-light-art"} />}
      {/* eslint-disable-next-line @next/next/no-img-element -- As above. */}
      {imageDark && <img src={imageDark} alt="" className="studio-dark-art" />}
      <p><strong>{title}</strong>{text && <span>{text}</span>}</p>
    </div>
  );
}
