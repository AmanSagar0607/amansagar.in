import { AgentReadable, AgentLink } from "@/components/agent-readable";
import Link from "@/components/preview-link";
import packageInfo from "../../package.json";
import { SectionNote } from "@/components/section-note";
import { AmanSignature } from "@/components/aman-signature";
import { ColophonReveal } from "@/components/colophon-reveal";

type SocialLink = { label: string; href: string };

function Detail({ label, children, wide = false, className = "" }: { label: string; children: React.ReactNode; wide?: boolean; className?: string }) {
  return (
    <ColophonReveal className={`colophon-cell${wide ? " colophon-cell-wide" : ""} ${className}`}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </ColophonReveal>
  );
}

export function SiteColophon({ links }: { links: SocialLink[] }) {
  const build = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.CF_PAGES_COMMIT_SHA;
  return (
    <section id="colophon" className="site-colophon scroll-mt-24" aria-labelledby="colophon-title">
      <SectionNote>A peek under<br />the hood</SectionNote>
      <ColophonReveal className="colophon-heading">
        <h2 id="colophon-title">amansagar.in</h2>
        <p>Software, AI systems, and tools by Aman Sagar.</p>
      </ColophonReveal>
      <dl className="colophon-grid">
        <Detail label="Crafted by">
          Aman Sagar
        </Detail>
        <Detail label="Source code">
          <Link href="https://github.com/AmanSagar0607/amansagar.in" target="_blank" rel="noopener noreferrer">GitHub</Link>
        </Detail>
        <Detail label="Typeface"><Link href="https://vercel.com/font" target="_blank" rel="noopener noreferrer">Geist</Link></Detail>
        <Detail label={build ? "Build" : "Made with"}>{build ? build.slice(0, 7) : "Next.js + TypeScript"}</Detail>
        <Detail label="Made by" wide>
          <AmanSignature />
          <p className="colophon-author-note">Software engineer · Delhi, India</p>
        </Detail>
        <Detail label="Inspired by" className="colophon-inspiration">
          <ul>
            <li><Link href="https://chanhdai.com/" target="_blank" rel="noopener noreferrer">Chánh Đại</Link></li>
            <li><Link href="https://ui.shadcn.com/" target="_blank" rel="noopener noreferrer">shadcn/ui</Link></li>
            <li><Link href="https://rareui.com">Rare UI</Link></li>
            <li><Link href="https://tailwindcss.com/" target="_blank" rel="noopener noreferrer">Tailwind CSS</Link></li>
          </ul>
        </Detail>
        <Detail label="Elsewhere" className="colophon-elsewhere">
          <AgentReadable as="nav" view="human" schema="Action" data={{
            id: "footer-links", title: "Elsewhere", url: "/", fields: Object.fromEntries(links.map(({ label, href }) => [label, href])),
            structuredData: { "@type": "ItemList", itemListElement: links.map(({ label, href }, index) => ({ "@type": "ListItem", position: index + 1, name: label, url: href })) },
          }}>
            <ul>{links.map((link) => <li key={`${link.label}-${link.href}`}><AgentLink href={link.href} label={link.label} action={link.href.startsWith("mailto:") ? "send-email" : "open-profile"} target="_blank" rel="noopener noreferrer">{link.label}</AgentLink></li>)}</ul>
          </AgentReadable>
        </Detail>
        <Detail label="A work in progress" wide><p>This site grows with the things I build and learn.</p></Detail>
        <Detail label="Stack" wide>
          <ul>
            <li>next@{packageInfo.dependencies.next}</li>
            <li>react@{packageInfo.dependencies.react}</li>
            <li>tailwindcss@{packageInfo.devDependencies.tailwindcss}</li>
            <li>typescript@{packageInfo.devDependencies.typescript}</li>
          </ul>
        </Detail>
      </dl>
    </section>
  );
}
