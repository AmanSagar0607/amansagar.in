import { BackLink } from "@/components/back-link";
import Image from "next/image";
import { getStudioContent } from "@/lib/studio-content";
import { ProjectRows } from "./project-rows";

/** Side labels for the three-paragraph About text. Any other length is shown without them. */
const labels = ["Who I am", "How I work", "Right now"];
const sentence = (text: string) => /[.!?:]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;

export async function StudioAbout() {
  const { settings, products, craft, archive } = await getStudioContent();
  const paragraphs = settings.aboutParagraphs ?? [];
  return (
    <main className="studio-about">
      <div className="back-row"><BackLink /><header>
        <Image src={settings.profileImageUrl ?? "/aman-avatar.webp"} alt="" width={96} height={96} priority />
        <div><h1>{settings.siteTitle}</h1><p>{settings.studioRole}</p></div>
      </header></div>
      <p className="studio-statement">{settings.aboutDescription}</p>
      {paragraphs.map((paragraph, index) => {
        const label = paragraphs.length === labels.length ? labels[index] : undefined;
        return (
          <section key={index} className="studio-about-row">
            {label && <h2>{label}</h2>}
            <p>{sentence(paragraph)}</p>
          </section>
        );
      })}
      <section className="studio-about-row"><h2>Things I made</h2><ProjectRows items={[...products, ...craft.filter((item) => item.image)]} meta="year" /></section>
      {archive.length > 0 && <section className="studio-about-row"><h2>Archive</h2><div><p className="studio-note-line">Earlier projects and studies, kept for the record.</p><ProjectRows items={archive} meta="year" /></div></section>}
    </main>
  );
}
