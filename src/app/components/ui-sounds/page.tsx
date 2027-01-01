import { BackLink } from "@/components/back-link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UiSoundLibrary } from "@/components/ui-sound-library";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { isPagePathVisible } from "@/lib/public-page-visibility";
import { uiSounds } from "@/lib/ui-sounds";

export const metadata: Metadata = {
  title: "UI Sound Effects",
  description: "Preview and download original UI sounds for buttons, navigation, feedback and more.",
  alternates: { canonical: "/components/ui-sounds" },
};

export default async function UiSoundsPage() {
  const settings = await getPublicSiteSettings();
  if (!isPagePathVisible("/components", settings.hiddenPages)) notFound();
  return (
    <main className="page-shell ui-sounds-page space-y-8 px-4 sm:px-6">
      <header className="space-y-3">
        <div className="back-row"><BackLink /><h1 className="text-4xl font-semibold tracking-tight">UI Sound Effects</h1></div>
        <p className="max-w-lg text-muted-foreground">
          {uiSounds.length} original sounds for UI interactions. Preview each one and download it as a WAV for your project.
        </p>
        <p className="text-sm text-muted-foreground">Free to use in personal and commercial projects. Attribution is optional.</p>
      </header>
      <UiSoundLibrary />
    </main>
  );
}
