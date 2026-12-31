import Image from "next/image";
import { getStudioContent } from "@/lib/studio-content";
import { ProjectRows } from "./project-rows";

export async function StudioAbout() {
  const { settings, products, craft, archive } = await getStudioContent();
  return (
    <main className="studio-about">
      <header>
        <Image src={settings.profileImageUrl ?? "/aman-avatar.webp"} alt="" width={64} height={64} priority />
        <div><h1>{settings.siteTitle}</h1><p>{settings.studioRole}</p></div>
      </header>
      <p className="studio-statement">{settings.aboutDescription}</p>
      <div className="studio-bio">{settings.aboutParagraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      <section><h2>Things I made</h2><ProjectRows items={[...products, ...craft.filter((item) => item.image)]} meta="year" /></section>
      {archive.length > 0 && <section><h2>Archive</h2><p className="studio-note-line">Earlier projects and studies, kept for the record.</p><ProjectRows items={archive} meta="year" /></section>}
    </main>
  );
}
