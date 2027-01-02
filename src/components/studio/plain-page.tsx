import Link from "next/link";
import type { ExperienceItemType } from "@/components/work-experience";
import type { SiteSettings } from "@/lib/admin/site-settings";
import { SITE_URL } from "@/lib/site-url";
import type { WallItem } from "@/lib/work-wall";
import { BackToPage } from "./view-split";

const Ref = ({ href, children }: { href: string; children: string }) => (
  <>[<Link href={href}>{children}</Link>](<wbr />{href.startsWith("/") ? SITE_URL + (href === "/" ? "" : href) : href})</>
);

/** The homepage as readable markdown, built from the same content. */
export function PlainPage({ settings, pages, projects, writing, experience }: {
  settings: SiteSettings; pages: [label: string, href: string][]; projects: WallItem[]; writing: WallItem[]; experience: ExperienceItemType[];
}) {
  return (
    <main className="studio-plain">
      <BackToPage />
      <h1><i># </i>{settings.siteTitle}</h1>
      <p><i>&gt; </i>{settings.studioRole}</p>
      <p>{settings.studioIntro}{settings.openToWork !== false && " I’m open to work."}</p>
      <h2><i>## </i>Pages</h2>
      <ul>{pages.map(([label, href]) => <li key={href}><Ref href={href}>{label}</Ref></li>)}</ul>
      <h2><i>## </i>Work</h2>
      <ul>{projects.map((item) => (
        <li key={item.id}><b>{item.title}</b>: {item.text}
          <ul>
            {item.href!.startsWith("/") && <li><Ref href={item.href!}>Details</Ref></li>}
            {item.site && <li><Ref href={item.site}>Project site</Ref></li>}
            {item.source && <li><Ref href={item.source}>GitHub</Ref></li>}
          </ul>
        </li>
      ))}</ul>
      <h2><i>## </i>Experience</h2>
      <ul>{experience.flatMap((company) => company.positions.map((position) => (
        <li key={position.id}><b>{position.title}</b>, {company.companyName} ({position.employmentPeriod.start} to {position.employmentPeriod.end ?? "present"})</li>
      )))}</ul>
      <h2><i>## </i>Writing</h2>
      <ul>{writing.map((item) => <li key={item.id}><Ref href={item.href!}>{item.title}</Ref></li>)}</ul>
      <h2><i>## </i>Contact</h2>
      <ul>
        <li>{settings.contactEmail}</li>
        {settings.socialLinks?.filter(({ href }) => href.startsWith("https://")).map(({ label, href }) => <li key={href}><Ref href={href}>{label}</Ref></li>)}
      </ul>
      <h2><i>## </i>For agents</h2>
      <ul>
        <li><Ref href="/index.md">Markdown</Ref></li><li><Ref href="/index.json">JSON</Ref></li><li><Ref href="/llms.txt">llms.txt</Ref></li>
      </ul>
    </main>
  );
}
