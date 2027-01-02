import { publicEmail } from "@/lib/public-email";
import Link from "next/link";
import { cookies } from "next/headers";
import { Fragment, Suspense, type CSSProperties } from "react";
import { AgentReadable } from "@/components/agent-readable";
import { MusicStatus } from "@/components/current-activity";
import { Contributions } from "@/components/global-playground";
import { handwriting } from "@/components/section-note";
import type { ExperienceItemType } from "@/components/work-experience";
import { bookingUrl } from "@/lib/booking";
import { SITE_URL } from "@/lib/site-url";
import { getStudioContent } from "@/lib/studio-content";
import { showGardenWalk } from "@/lib/studio-copy";
import { CopyEmail } from "./copy-email";
import { WorkList } from "./work-list";
import { WritingCover } from "@/components/writing-cover";
import { ExperienceRows } from "./experience-rows";
import { SkillRows } from "./skill-rows";
import { getPublicSkills } from "@/lib/public-skills";
import { OpenToWork } from "./open-to-work";
import { PlainPage } from "./plain-page";
import { HomeLayout } from "./home-layout";
import { WorkWall } from "./work-wall";
import { arrangeWall } from "@/lib/work-wall";
import { parseStudioLayout, studioLayoutCookie } from "@/lib/studio-layout";
import { TwoViews } from "./two-views";
import { RoleLine } from "./role-line";
import { ViewSplit } from "./view-split";
import { VisitorLine, WidgetButton } from "./studio-widgets";
import { WordPreview } from "./word-preview";
import { SocialStories } from "@/components/ui/social-stories";
import { uploadedAt } from "@/lib/photo-gallery";
import { isStoryLive } from "@/lib/stories";
import { IconBrandX } from "@/components/icons";

export async function StudioHome({ fallbackExperience }: { fallbackExperience: ExperienceItemType[] }) {
  const { settings, visible, products, craft, archive, writing, photos, note } = await getStudioContent();
  const skills = (await getPublicSkills()).map(({ slug, title, description }) => ({ slug, title, description }));
  const initialLayout = parseStudioLayout((await cookies()).get(studioLayoutCookie)?.value);
  const items = arrangeWall([...products, ...craft, ...writing, ...photos, ...(note ? [note] : [])]);
  const experience = settings.workExperience ?? fallbackExperience;
  const employer = experience.find((entry) => entry.isCurrentEmployer);
  const position = employer?.positions[0]?.title;

  const social = (name: string) => settings.socialLinks?.find((link) => link.label.toLowerCase().split(/[^a-z]/)[0] === name);
  const github = social("github")?.href;
  const x = social("x");
  const username = github?.match(/^https:\/\/github\.com\/([a-z\d-]+)\/?$/i)?.[1];
  // KnockMail first, then the rest of what is in progress.
  const building = products.filter((project) => project.building).sort((a, b) => Number(b.title === "KnockMail") - Number(a.title === "KnockMail"));
  const location = settings.profileLocation ?? "India";
  // Stories added in the admin come first; without any, they are made from project pictures.
  const added = (settings.stories ?? []).filter((story) => isStoryLive(story)).map((story) => ({
    id: story.id, label: "Story", title: story.title, caption: story.description,
    mediaUrl: story.mediaUrl, linkUrl: story.link, songUrl: story.songUrl, songTitle: story.songTitle, whole: story.whole, postedAt: uploadedAt(story.mediaUrl) * 1000 || undefined, open: true, songStart: story.songStart, songEnd: story.songEnd,
  }));
  const projectStories = [...building, ...products.filter((project) => !project.building)]
    .filter((project) => project.image && project.href)
    .slice(0, 5)
    .map((project) => ({
      id: project.id, label: project.building ? "Building now" : "Project",
      title: project.title, caption: project.text, mediaUrl: project.image!, linkUrl: project.href!,
    }));
  const stories = added.length ? added : projectStories;

  const pages = ([["Home", "/"], ["About", "/about"], ["Projects", "/projects"], ["Writing", "/writing"], ["Designs", "/designs"], ["Components", "/components"], ["Journey", "/journey"], ["Contact", "/contact"]] as [string, string][])
    .filter(([, href]) => visible(href));
  const askChatGpt = `https://chatgpt.com/?q=${encodeURIComponent(`Read ${SITE_URL}/llms.txt and tell me about ${settings.siteTitle} and the projects listed there.`)}`;

  return (
    <ViewSplit plain={<PlainPage settings={settings} pages={pages} projects={[...products, ...craft.filter((item) => item.image), ...archive]} writing={writing} experience={experience} />}>
    <>
    <HomeLayout initial={initialLayout} style={{ "--studio-hand": handwriting.style.fontFamily } as CSSProperties}
      identity={
      <AgentReadable schema="Person" className="studio-identity" data={{
        id: "about", title: settings.siteTitle, url: "/", description: settings.profileBio,
        fields: {
          Tagline: settings.profileTagline, Building: building.map(({ title }) => title).join(", "), "Project URL": settings.featuredProjectUrl,
          "Project description": settings.featuredProjectDescription, Focus: settings.profileFocus, Current: settings.profileRole,
          Location: location, Availability: settings.profileAvailability,
        },
        structuredData: {
          email: settings.contactEmail, jobTitle: settings.profileRole, image: settings.profileImageUrl,
          sameAs: (settings.socialLinks ?? []).filter(({ href }) => href.startsWith("https://")).map(({ href }) => href),
        },
      }}>
        <div className="studio-who">
          <SocialStories stories={stories} hand={handwriting.className} profile={{ name: settings.siteTitle, avatarUrl: settings.profileImageUrl ?? "/aman-avatar.webp" }} />
          <div>
            <h1>
              <Link href="/about">{settings.siteTitle}</Link>
            </h1>
            <RoleLine role={settings.studioRole} />
          </div>
        </div>
        <div className="studio-bio">
          <p>{settings.studioIntro}</p>
          {employer && position && <p>{position} at <a href="#experience" className="studio-word">{employer.companyName}</a>.</p>}
          {building.length > 0 && <p>
            Currently building{" "}
            {building.map((item, index) => <Fragment key={item.id}>
              {index > 0 && (index === building.length - 1 ? " and " : ", ")}
              <WordPreview href={item.href!} card={<PreviewCard image={item.image} imageDark={item.imageDark} title={item.title} text={item.text} />}>{item.title}</WordPreview>
            </Fragment>)}.
          </p>}
          <p>
            Based in <WidgetButton id="location" className="studio-word">{location}</WidgetButton>.
          </p>
          {settings.openToWork !== false && <OpenToWork />}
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
            <div>
              <IconBrandX aria-hidden="true" />
              <strong>{settings.siteTitle}</strong>
              <span>{x.handle}</span>
              <p>{settings.studioRole}</p>
              {building.slice(0, 2).map((item) => <a key={item.id} href={item.site ?? item.href} {...(item.site ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{item.site ? new URL(item.site).hostname.replace(/^www\./, "") : item.title}</a>)}
              {(settings.xFollowing || settings.xFollowers) && <p className="studio-x-counts">
                {settings.xFollowing && <span><b>{settings.xFollowing}</b> Following</span>}
                {settings.xFollowers && <span><b>{settings.xFollowers}</b> Followers</span>}
              </p>}
            </div>
          </div>}><span className="studio-scribble">X<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 14C9 3 12 3 10 12s4 9 9-2 7-5 5 3 5 8 13-6" pathLength="1" /></svg></span></WordPreview></li>}
          <li><a href={bookingUrl} target="_blank" rel="noopener noreferrer">book a call</a></li>
          <li><a href={askChatGpt} target="_blank" rel="noopener noreferrer">ask ChatGPT about me</a></li>
          <li><CopyEmail email={publicEmail} /></li>
          <li className="studio-wide-only"><WidgetButton id="music">music <span className="studio-hand"><MusicStatus quiet /></span></WidgetButton></li>
        </ul>
        <VisitorLine />
      </AgentReadable>
      }
      focus={
      <TwoViews products={products} craft={craft}>
        {writing.length > 0 && <section className="studio-section">
          <WorkList heading="Writing" icon="writing" label="Latest writing" action="open-post"
            footer={visible("/writing") && <p className="studio-all"><Link href="/writing">All writing</Link></p>}
            items={writing.slice(0, 4).map((post) => {
              const cover = <WritingCover title={post.title} slug={post.slug!} image={post.image} />;
              return { id: post.id, title: post.title, href: post.href!, text: post.text, art: cover, mark: cover, meta: post.year ? [String(post.year)] : undefined };
            })} />
        </section>}
        <section id="experience" className="studio-experience">
          <h2>Experience</h2>
          <ExperienceRows experiences={experience} />
        </section>
        {skills.length > 0 && <section id="skills" className="studio-experience"><SkillRows skills={skills} /></section>}
      </TwoViews>
      }
      wall={
      <WorkWall items={items} archive={archive} skills={skills.length > 0 && <SkillRows skills={skills} />} links={{
        ...(visible("/writing") && { writing: ["All writing", "/writing"] }),
        ...(visible("/components") && { craft: ["Interface sounds", "/components/ui-sounds"] }),
      }}>
        <h2>Experience</h2>
        <ExperienceRows experiences={experience} />
      </WorkWall>
      }
    />
    </>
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
