"use client";
import { studioCopy } from "@/lib/studio-copy";
import { Input as FormInput } from "@/components/ui/input";
import { Textarea as FormTextarea } from "@/components/ui/textarea";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "@/components/ui/rare-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowDown, ArrowLeft, ArrowUp, BriefcaseBusiness, ChevronRight, Code, Globe, Home, InfoIcon, LayoutGrid, Link2, Settings, Sparkles, UserRound } from "@/components/icons";
import { listDocuments, saveContent, uploadMedia, type AdminDocument } from "@/lib/admin/client";
import { contentWidth, defaultSiteSettings, normalizeNavigationItems, profileStatusLabels, type ProfileStatus, type SiteSettings } from "@/lib/admin/site-settings";
import { defaultActivity } from "@/lib/current-activity";
import { ActivitySettings } from "./activity-settings";
import { ProfileStatusIcon } from "@/components/profile-status";
import { WorkExperienceSettings } from "./work-experience-settings";
import { NavigationManager } from "./navigation-manager";
import { ComponentShowcaseManager } from "./component-showcase-settings";
import { SponsorSettings } from "./sponsor-settings";
import { StorySettings } from "./story-settings";
import { NotepadSettings } from "./notepad-settings";
import { widgetLabels, type WidgetId } from "@/lib/hero-widgets";
import { SiteVersionSwitch } from "./site-version-switch";
import type { SiteDesign } from "@/lib/site-design";
import { WinterSettings } from "./winter-settings";
import { defaultWinterTheme } from "@/lib/winter-theme";
import { defaultNotepad } from "@/lib/notepad";
import { defaultSponsorSettings } from "@/lib/sponsors";
import { defaultFooterVisibility, type FooterVisibility } from "@/lib/footer-visibility";
import { defaultFooterWorm } from "@/lib/footer-worm";
import { WormSettings } from "@/components/admin/worm-settings";
const inputClass =
  "border-input bg-background focus-visible:ring-ring mt-1 min-h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2";
const settingsGroups = [
  { title: "Identity", accent: "bg-sky-500", sections: [
    { title: "General", description: "Site title and description", icon: Settings },
    { title: "Profile", description: "Avatar, bio and résumé", icon: UserRound },
    { title: "Social", description: "Social and contact links", icon: Link2 },
  ] },
  { title: "Pages", accent: "bg-emerald-500", sections: [
    { title: "Homepage", description: "Homepage headings and release version", icon: Home },
    { title: "Stories", description: "Pictures, videos and songs on your avatar", icon: Sparkles },
    { title: "About", description: "About page introduction and copy", icon: InfoIcon },
    { title: "Experience", description: "Work history and roles", icon: BriefcaseBusiness },
    { title: "Stack", description: "Technology groups", icon: Code },
  ] },
  { title: "Site controls", accent: "bg-violet-500", sections: [
    { title: "Navigation", description: "Menu links, visibility and order", icon: Globe },
    { title: "Components", description: "Gallery visibility, order and badges", icon: LayoutGrid },
    { title: "Sponsors", description: "Sponsor cards and page placement", icon: Link2 },
    { title: "Widgets", description: "Floating widgets on public pages", icon: LayoutGrid },
    { title: "Winter theme", description: "Snow, Santa caps and fairy lights", icon: Sparkles },
    { title: "Footer", description: "Footer details and the dune sandworms", icon: Settings },
  ] },
] as const;

type SettingsSection = (typeof settingsGroups)[number]["sections"][number];
type SettingsTab = SettingsSection["title"];

function withCurrentNavigation(settings: SiteSettings): SiteSettings {
  return {
    ...settings,
    hiddenPages: settings.hiddenPages?.map(path => path === "/blog" ? "/writing" : path),
    navigationItems: normalizeNavigationItems(settings.navigationItems ?? defaultSiteSettings.navigationItems ?? []),
  };
}

export function SettingsScreen({ initial }: { initial: SiteSettings }) {
  const [settings, setSettings] = useState(() => withCurrentNavigation(initial));
  const [savedSettings, setSavedSettings] = useState(initial);
  const footer = settings.footerVisibility ?? defaultFooterVisibility;
  const [resumeDocuments, setResumeDocuments] = useState<AdminDocument[]>([]);
  const [resumeLoadError, setResumeLoadError] = useState("");
  const [resumeChoice, setResumeChoice] = useState("");
  useEffect(() => { void listDocuments().then(setResumeDocuments).catch(() => setResumeLoadError("Could not load private PDFs. Check your document storage configuration.")); }, []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);
  const [profileImageUploadError, setProfileImageUploadError] = useState("");
  const [activeTab, setActiveTab] = useState<SettingsTab | null>(null);
  const activeSection = settingsGroups.flatMap<SettingsSection>((group) => group.sections).find((section) => section.title === activeTab);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (restoreFocus.current) headingRef.current?.focus();
  }, [activeTab]);
  const pendingInvalid = useRef(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    const spotify = url.searchParams.get("spotify");
    if (spotify === "connected" || spotify === "cancelled") {
      setActiveTab("Profile");
      url.searchParams.delete("spotify");
      window.history.replaceState(null, "", url);
    }
  }, []);
  const profileImageInput = useRef<HTMLInputElement | null>(null);
  function change<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setValidationError("");
  }
  async function uploadProfileImage(file: File) {
    setUploadingProfileImage(true);
    setProfileImageUploadError("");
    try {
      const asset = await uploadMedia(file);
      change("profileImageUrl", asset.url);
      toast.success("Image uploaded. Save settings to publish it.");
    } catch (cause) {
      setProfileImageUploadError(
        cause instanceof Error ? cause.message : "Could not upload this image.",
      );
    } finally {
      setUploadingProfileImage(false);
    }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await saveContent("settings", withCurrentNavigation(settings), "site");
      setSettings(withCurrentNavigation(result.record));
      setSavedSettings(result.record);
      setSaved(true);
      if (result.revalidated) toast.success("Settings saved.");
      if (!result.revalidated)
        toast.warning(
          "Settings saved, but public pages could not be refreshed.",
        );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save settings.",
      );
    } finally {
      setSaving(false);
    }
  }
  /** Saves only the version, so edits still waiting in the form are neither published nor lost. */
  async function switchVersion(siteDesign: SiteDesign) {
    setSaving(true);
    setError("");
    try {
      const result = await saveContent("settings", withCurrentNavigation({ ...savedSettings, siteDesign }), "site");
      setSavedSettings(result.record);
      setSettings((current) => ({ ...current, siteDesign }));
      if (result.revalidated) toast.success(`Version ${siteDesign === "studio" ? 2 : 1} is now live.`);
      else toast.warning("Version saved, but public pages could not be refreshed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not switch the site version.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5" onInvalidCapture={(event) => {
      const target = event.target as HTMLElement;
      const panel = target.closest<HTMLElement>("[data-settings-tab]");
      if (!panel) return;
      event.preventDefault();
      if (pendingInvalid.current) return;
      pendingInvalid.current = true;
      const field = target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      const label = field.closest("label")?.textContent?.trim();
      setValidationError(`${label ? `${label}: ` : ""}${field.validationMessage || "Please check this field."}`);
      setActiveTab(panel.dataset.settingsTab as SettingsTab);
      window.setTimeout(() => { target.focus(); pendingInvalid.current = false; }, 0);
    }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {activeSection && (
            <button type="button" className="text-muted-foreground hover:text-foreground mb-2 inline-flex min-h-8 items-center gap-2 rounded-md text-sm focus-visible:outline-2 focus-visible:outline-offset-4" onClick={() => { restoreFocus.current = true; setActiveTab(null); }}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              All settings
            </button>
          )}
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight">{activeSection?.title ?? "Settings"}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{activeSection?.description ?? "Manage your public profile and site content."}</p>
        </div>
        <Button type="submit" disabled={saving || uploadingProfileImage}>
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-500/50 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </p>
      )}
      {validationError && (
        <p role="alert" className="rounded-md border border-red-500/50 px-4 py-3 text-sm text-red-500">
          {validationError}
        </p>
      )}
      {saved && (
        <p role="status" className="text-muted-foreground text-sm">
          Settings saved.
        </p>
      )}
      {!activeSection && <SiteVersionSwitch live={savedSettings.siteDesign ?? "studio"} disabled={saving || uploadingProfileImage} onSwitch={switchVersion} />}
      {!activeSection && (
        <div className="grid max-w-6xl items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {settingsGroups.map(({ title, accent, sections }) => (
            <section key={title} className="bg-card min-w-0 rounded-xl border p-3">
              <h2 className="flex items-center gap-2 px-2 pt-1 pb-3 text-sm font-semibold">
                <span className={`h-4 w-0.5 rounded-full ${accent}`} aria-hidden="true" />
                {title}
              </h2>
              <div className="space-y-2">
                {sections.map(({ title: section, description, icon: Icon }) => (
                  <button key={section} type="button" className="bg-background/70 hover:bg-muted focus-visible:border-ring focus-visible:ring-ring/40 group flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left focus-visible:ring-2 focus-visible:outline-none" onClick={() => { restoreFocus.current = true; setActiveTab(section); }}>
                    <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-md border">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{section}</span>
                      <span className="text-muted-foreground mt-0.5 block text-xs leading-5">{description}</span>
                    </span>
                    <ChevronRight className="text-muted-foreground group-hover:text-foreground size-4 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      <Card hidden={!activeSection} className={activeSection ? "max-w-4xl gap-0" : "hidden"}><CardContent>
        <section hidden={activeTab !== "Stories"} data-settings-tab="Stories">
          {/* Functional updates, so an upload that finishes late keeps edits made meanwhile. */}
          <StorySettings value={settings.stories ?? []} onChange={(next) => { setSettings((current) => ({ ...current, stories: next(current.stories ?? []) })); setSaved(false); }} />
        </section>
        <section hidden={activeTab !== "General"} data-settings-tab="General" className="space-y-4">
          <div>
            <label className="block text-sm font-medium">
              Content width (px)
              <FormInput type="number" className={inputClass} min={contentWidth.min} max={contentWidth.max} step={1}
                value={settings.contentWidth ?? ""} placeholder={String(contentWidth.default)} aria-describedby="content-width-help"
                onChange={(event) => change("contentWidth", event.target.value === "" ? undefined : event.target.valueAsNumber)} />
            </label>
            <p id="content-width-help" className="mt-1 text-xs text-muted-foreground">Maximum width of the central column on every public page. The wall layout of the home page stays wide. Leave blank for {contentWidth.default} px.</p>
          </div>
          <label className="block text-sm font-medium">
            Site title
            <FormInput
              required
              maxLength={120}
              className={inputClass}
              value={settings.siteTitle}
              onChange={(event) => change("siteTitle", event.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            Site description
            <FormTextarea
              required
              maxLength={320}
              rows={4}
              className={inputClass}
              value={settings.siteDescription}
              onChange={(event) =>
                change("siteDescription", event.target.value)
              }
            />
          </label>
          </section>
          <section hidden={activeTab !== "Profile"} data-settings-tab="Profile" className="space-y-4">
          <label className="block text-sm font-medium">
            Profile tagline
            <FormInput required maxLength={500} className={inputClass} value={settings.profileTagline ?? defaultSiteSettings.profileTagline} onChange={(event) => change("profileTagline", event.target.value)} />
          </label>
          <fieldset>
            <legend className="text-sm font-medium">Avatar status</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(profileStatusLabels) as ProfileStatus[]).map((status) => (
                <label key={status} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="profile-status"
                    value={status}
                    checked={(settings.profileStatus ?? "hidden") === status}
                    onChange={() => change("profileStatus", status)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    <ProfileStatusIcon status={status} />
                    {profileStatusLabels[status]}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Visitors see the selected status on your avatar after you save.</p>
          </fieldset>
          <div className="space-y-2">
            <label htmlFor="profile-image-url" className="block text-sm font-medium">Profile image URL</label>
            <FormInput
              id="profile-image-url"
              type="text"
              inputMode="url"
              maxLength={2048}
              placeholder="/aman-avatar.webp or https://example.com/photo.webp"
              className={inputClass}
              value={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl}
              onChange={(event) => change("profileImageUrl", event.target.value)}
            />
            <p className="text-muted-foreground text-xs">Use an image from your site or an HTTPS image URL. Leave blank to use the default avatar.</p>
            <div className="flex flex-wrap items-center gap-3">
              <FormInput
                ref={profileImageInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="sr-only"
                aria-label="Upload profile image"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void uploadProfileImage(file);
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadingProfileImage}
                onClick={() => profileImageInput.current?.click()}
              >
                {uploadingProfileImage ? "Uploading image…" : "Upload image"}
              </Button>
              <span className="text-muted-foreground text-xs">JPEG, PNG, WebP, GIF or AVIF · up to 50 MiB</span>
            </div>
            {profileImageUploadError && <p role="alert" className="text-destructive text-sm">{profileImageUploadError}</p>}
            <div className="flex items-center gap-3 rounded-md border p-3">
              <Image
                key={settings.profileImageUrl || defaultSiteSettings.profileImageUrl}
                src={settings.profileImageUrl || defaultSiteSettings.profileImageUrl || "/aman-avatar.webp"}
                alt="Profile image preview"
                width={64}
                height={64}
                unoptimized
                className="size-16 rounded-full border object-cover"
              />
              <span className="text-muted-foreground text-sm">Homepage profile preview</span>
            </div>
          </div>
          <label className="block text-sm font-medium">
            Profile role
            <FormInput required maxLength={500} className={inputClass} value={settings.profileRole ?? defaultSiteSettings.profileRole} onChange={(event) => change("profileRole", event.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Profile introduction
            <FormTextarea required maxLength={500} rows={4} className={inputClass} value={settings.profileBio ?? defaultSiteSettings.profileBio} onChange={(event) => change("profileBio", event.target.value)} />
          </label>
          {([
            ["profileFocus", "Focus"],
            ["profileLocation", "Location"],
            ["profileAvailability", "Availability"],
          ] as const).map(([key, label]) => <label key={key} className="block text-sm font-medium">{label}<FormInput required maxLength={500} className={inputClass} value={settings[key] ?? defaultSiteSettings[key]} onChange={(event) => change(key, event.target.value)} /></label>)}
          {activeTab === "Profile" && <ActivitySettings value={settings.activity ?? defaultActivity} onChange={value => change("activity", value)} />}
          <label className="block text-sm font-medium">Featured project name<FormInput required maxLength={500} className={inputClass} value={settings.featuredProjectName ?? defaultSiteSettings.featuredProjectName} onChange={(event) => change("featuredProjectName", event.target.value)} /></label>
          <label className="block text-sm font-medium">Featured project URL (HTTPS)<FormInput required type="url" maxLength={2048} className={inputClass} value={settings.featuredProjectUrl ?? defaultSiteSettings.featuredProjectUrl} onChange={(event) => change("featuredProjectUrl", event.target.value)} /></label>
          <label className="block text-sm font-medium">Featured project description<FormTextarea required rows={2} maxLength={500} className={inputClass} value={settings.featuredProjectDescription ?? defaultSiteSettings.featuredProjectDescription} onChange={(event) => change("featuredProjectDescription", event.target.value)} /></label>
          <label className="block text-sm font-medium">
            Public contact email
            <FormInput
              required
              type="email"
              maxLength={320}
              className={inputClass}
              value={settings.contactEmail}
              onChange={(event) => change("contactEmail", event.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            Backup résumé URL
            <FormInput required type="url" maxLength={2048} className={inputClass} value={settings.resumeUrl ?? defaultSiteSettings.resumeUrl} onChange={(event) => change("resumeUrl", event.target.value)} />
          </label>
          <div className="space-y-3 rounded-lg border p-4">
            <div><h3 className="font-semibold">Résumé versions</h3><p className="text-muted-foreground text-sm">Upload PDFs in Media → Private PDFs, then add them here. Saving makes the selected version public at /resume; all other documents stay private.</p></div>
            {resumeLoadError && <p role="alert" className="text-sm text-red-500">{resumeLoadError}</p>}
            <label className="block text-sm font-medium">Add a PDF version
              <select className={inputClass} value={resumeChoice} onChange={(event) => setResumeChoice(event.target.value)}>
                <option value="">Choose a private PDF</option>
                {resumeDocuments.filter((doc) => !(settings.resumeVersions ?? []).includes(doc.id)).map((doc) => <option key={doc.id} value={doc.id}>{doc.originalFilename} · {new Date(doc.createdAt).toLocaleDateString()}</option>)}
              </select>
            </label>
            <Button type="button" variant="outline" disabled={!resumeChoice} onClick={() => { change("resumeVersions", [...(settings.resumeVersions ?? []), resumeChoice]); setResumeChoice(""); }}>Add version</Button>
            <label className="block text-sm font-medium">Currently published version
              <select className={inputClass} value={settings.activeResumeId ?? ""} onChange={(event) => change("activeResumeId", event.target.value)}>
                <option value="">Use backup URL only</option>
                {(settings.resumeVersions ?? []).map((id) => { const doc = resumeDocuments.find((item) => item.id === id); return <option key={id} value={id}>{doc ? `${doc.originalFilename} · ${new Date(doc.createdAt).toLocaleDateString()}` : `Unavailable PDF (${id})`}</option>; })}
              </select>
            </label>
            <ul className="space-y-2">{(settings.resumeVersions ?? []).map((id) => { const doc = resumeDocuments.find((item) => item.id === id); return <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{doc?.originalFilename ?? "Unavailable PDF"}{id === settings.activeResumeId ? " · Selected" : ""}</span><div className="flex gap-2"><a className="underline" href={`/api/admin/documents/${encodeURIComponent(id)}/preview`} target="_blank" rel="noopener noreferrer">Preview</a><button type="button" className="underline" onClick={() => setSettings((current) => ({ ...current, resumeVersions: (current.resumeVersions ?? []).filter((item) => item !== id), activeResumeId: current.activeResumeId === id ? "" : current.activeResumeId }))}>Remove</button></div></li>; })}</ul>
            <p className="text-muted-foreground text-xs">Select an earlier version to restore it, then save settings. Removing a version here does not delete its PDF.</p>
          </div>
          </section>
          <section hidden={activeTab !== "About"} data-settings-tab="About" className="space-y-4">
          <label className="block text-sm font-medium">About page description<FormTextarea required maxLength={500} rows={3} className={inputClass} value={settings.aboutDescription ?? defaultSiteSettings.aboutDescription} onChange={(event) => change("aboutDescription", event.target.value)} /></label>
          <fieldset className="space-y-3 border-t pt-4"><legend className="text-sm font-semibold">About page paragraphs</legend>
            {(settings.aboutParagraphs ?? defaultSiteSettings.aboutParagraphs ?? []).map((paragraph, index) => <div key={index} className="space-y-2"><label className="block text-sm font-medium">Paragraph {index + 1}<FormTextarea required maxLength={5000} rows={4} className={inputClass} value={paragraph} onChange={(event) => { const paragraphs = [...(settings.aboutParagraphs ?? defaultSiteSettings.aboutParagraphs ?? [])]; paragraphs[index] = event.target.value; change("aboutParagraphs", paragraphs); }} /></label><Button type="button" variant="outline" onClick={() => change("aboutParagraphs", (settings.aboutParagraphs ?? defaultSiteSettings.aboutParagraphs ?? []).filter((_, i) => i !== index))}>Remove paragraph {index + 1}</Button></div>)}
            <Button type="button" variant="outline" onClick={() => change("aboutParagraphs", [...(settings.aboutParagraphs ?? defaultSiteSettings.aboutParagraphs ?? []), ""])}>Add paragraph</Button>
          </fieldset>
          </section>
          <section hidden={activeTab !== "Experience"} data-settings-tab="Experience" className="space-y-4">
          <WorkExperienceSettings value={settings.workExperience ?? defaultSiteSettings.workExperience ?? []} onChange={(value) => change("workExperience", value)} />
          </section>
          <section hidden={activeTab !== "Stack"} data-settings-tab="Stack" className="space-y-4">
          <fieldset className="space-y-4 border-t pt-4">
            <legend className="text-sm font-semibold">Technology stack</legend>
            {(settings.technologyStack ?? defaultSiteSettings.technologyStack ?? []).map((group, index) => <div key={index} className="space-y-2 rounded-md border p-3">
              <label className="block text-sm font-medium">Group name<FormInput required maxLength={100} className={inputClass} value={group.label} onChange={(event) => { const groups = [...(settings.technologyStack ?? defaultSiteSettings.technologyStack ?? [])]; groups[index] = { ...group, label: event.target.value }; change("technologyStack", groups); }} /></label>
              <label className="block text-sm font-medium">Technologies (one per line)<FormTextarea key={JSON.stringify(group.items)} rows={4} className={inputClass} defaultValue={group.items.join("\n")} onBlur={(event) => { const groups = [...(settings.technologyStack ?? defaultSiteSettings.technologyStack ?? [])]; groups[index] = { ...groups[index], items: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) }; change("technologyStack", groups); }} /></label>
              <Button type="button" variant="outline" onClick={() => change("technologyStack", (settings.technologyStack ?? defaultSiteSettings.technologyStack ?? []).filter((_, i) => i !== index))}>Remove {group.label || "group"}</Button>
            </div>)}
            <Button type="button" variant="outline" onClick={() => change("technologyStack", [...(settings.technologyStack ?? defaultSiteSettings.technologyStack ?? []), { label: "", items: [] }])}>Add technology group</Button>
          </fieldset>
          </section>
          <section hidden={activeTab !== "Social"} data-settings-tab="Social" className="space-y-4">
          <fieldset className="space-y-4 border-t pt-4">
            <legend className="text-sm font-semibold">Social links</legend>
            {(settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []).map((link, index) => (
              <div key={index} className="space-y-2 rounded-md border p-3">
                {(["label", "handle", "href"] as const).map((field) => (
                  <label key={field} className="block text-sm font-medium">
                    {field === "href" ? "HTTPS or email URL" : field === "label" ? "Label" : "Handle"}
                    <FormInput required={field !== "handle"} className={inputClass} value={link[field]} onChange={(event) => {
                      const links = [...(settings.socialLinks ?? defaultSiteSettings.socialLinks ?? [])];
                      links[index] = { ...links[index], [field]: event.target.value };
                      change("socialLinks", links);
                    }} />
                  </label>
                ))}
                <Button type="button" variant="outline" onClick={() => change("socialLinks", (settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []).filter((_, position) => position !== index))}>Remove {link.label || "link"}</Button>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={() => change("socialLinks", [...(settings.socialLinks ?? defaultSiteSettings.socialLinks ?? []), { label: "", handle: "", href: "" }])}>Add social link</Button>
          </fieldset>
          </section>
          <section hidden={activeTab !== "Homepage"} data-settings-tab="Homepage" className="space-y-4">
            <h2 className="font-medium">Homepage content</h2>
            {([ ["homepageProjectsTitle", "Projects heading"], ["homepageProjectsDescription", "Projects introduction"], ["homepageBlogTitle", "Blog heading"], ["homepageBlogDescription", "Blog introduction"] ] as const).map(([key, label]) => <label key={key} className="block text-sm font-medium">{label}<FormInput className={inputClass} maxLength={500} value={settings[key] ?? defaultSiteSettings[key] ?? ""} onChange={(event) => change(key, event.target.value)} /></label>)}
            <p className="text-muted-foreground text-sm">Pinned projects appear first on the homepage and Projects page. Use Projects → Website project order to arrange projects within each group. New projects start first unless you choose another order.</p>
            <label className="block text-sm font-medium">Release version<FormInput className={inputClass} pattern="[0-9]+\.[0-9]+\.[0-9]+(-[a-z0-9.-]+)?" title="Use semantic versioning, such as 1.2.3 or 1.2.3-beta.1." value={settings.releaseVersion ?? "1.0.0"} onChange={(event) => change("releaseVersion", event.target.value)} /></label>
            <div className="flex flex-wrap gap-2">{([ ["patch", 2], ["minor", 1], ["major", 0] ] as const).map(([label, index]) => <Button key={label} type="button" variant="outline" onClick={() => { const parts = (settings.releaseVersion ?? "1.0.0").split(".").map(Number); parts[index] += 1; for (let i = index + 1; i < 3; i++) parts[i] = 0; change("releaseVersion", parts.join(".")); }}>Bump {label}</Button>)}</div>
            <p className="text-muted-foreground text-xs">Release version is shown in admin only and is never included in public page metadata.</p>
            <NotepadSettings value={settings.notepad ?? defaultNotepad} onChange={(note) => change("notepad", note)} />
            <fieldset className="space-y-2 rounded-xl border p-4">
              <legend className="px-1 text-sm font-medium">Latest X post</legend>
              <label className="grid gap-1 text-sm">Post link
                <FormInput type="url" maxLength={300} placeholder="https://x.com/AmanSagar0607/status/2133645856712863953" value={settings.featuredXPost?.url ?? "https://x.com/AmanSagar0607/status/2133645856712863953"} onChange={(event) => change("featuredXPost", { url: event.target.value, text: "" })} />
              </label>
              <p className="text-sm text-muted-foreground">Paste a post link from your X account and save settings. Tracking parameters are removed automatically. The official embed loads the post content without an API key.</p>
            </fieldset>
          </section>
          <section hidden={activeTab !== "Navigation"} data-settings-tab="Navigation" className="space-y-4">
            <NavigationManager value={settings.navigationItems ?? defaultSiteSettings.navigationItems ?? []} onChange={(navigationItems) => change("navigationItems", navigationItems)} />
          </section>
          <section hidden={activeTab !== "Components"} data-settings-tab="Components">
            <ComponentShowcaseManager value={settings.componentShowcase} onChange={(value) => change("componentShowcase", value)} />
          </section>
          <section hidden={activeTab !== "Sponsors"} data-settings-tab="Sponsors">
            <SponsorSettings value={settings.sponsors ?? defaultSponsorSettings} onChange={(sponsors) => change("sponsors", sponsors)} />
          </section>
          <section hidden={activeTab !== "Widgets"} data-settings-tab="Widgets" className="space-y-3">
            <p className="text-sm text-muted-foreground">Choose a side for each widget. Use the arrows to set the order, then save settings. Hidden widgets are also removed from mobile launchers.</p>
            <fieldset className="space-y-2 rounded-xl border p-4">
              <legend className="px-1 text-sm font-medium">Zappa visitor analytics</legend>
              <label className="grid gap-1 text-sm font-medium">Analytics card style
                <select className="rounded-md border bg-background p-2" value={settings.zappaAnalyticsCardStyle ?? "custom"}
                  onChange={event => change("zappaAnalyticsCardStyle", event.target.value as "custom" | "embed")}>
                  <option value="custom">Custom portfolio glass card</option>
                  <option value="embed">Official Zappa embed</option>
                </select>
              </label>
              <p className="text-xs text-muted-foreground">The custom card matches this portfolio. The official embed uses Zappa’s own card and follows your portfolio’s light or dark theme. Both use the sharing link below.</p>
              <label className="grid gap-1 text-sm font-medium">Public analytics sharing link
                <FormInput type="url" maxLength={4096} placeholder="https://www.zappa.in/api/public/insights?token=…"
                  value={settings.zappaAnalyticsSharingUrl ?? defaultSiteSettings.zappaAnalyticsSharingUrl ?? ""}
                  onChange={event => change("zappaAnalyticsSharingUrl", event.target.value)} aria-describedby="zappa-sharing-help" />
              </label>
              <p id="zappa-sharing-help" className="text-sm text-muted-foreground">Enable public sharing in Zappa, then paste the public insights or official embed URL containing ?token= and save settings. This updates the Visitors card and expanded analytics view on desktop and mobile. Leave blank to disconnect. Use only a public sharing link, never an API key.</p>
            </fieldset>
            <label className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
              Visitor analytics window
              <select className="rounded-md border bg-background p-2" value={settings.visitorWindowVisibility ?? "hidden"}
                onChange={event => change("visitorWindowVisibility", event.target.value as SiteSettings["visitorWindowVisibility"])}>
                <option value="hidden">Hidden</option>
                <option value="desktop">Desktop hero widths</option>
                <option value="mobile">Mobile and narrow widths</option>
                <option value="all">All widths</option>
              </select>
            </label>
            <label className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
              Analytics reporting period
              <select className="rounded-md border bg-background p-2" value={settings.analyticsDays ?? 30}
                onChange={event => change("analyticsDays", Number(event.target.value) as 7 | 30 | 60 | 90)}>
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>


              </select>
            </label>
            <ol aria-label="Widget order" className="divide-y overflow-hidden rounded-lg border">
              {(() => {
                const ids = Object.keys(widgetLabels) as WidgetId[];
                const order = [...new Set([...(settings.heroWidgetOrder ?? []), ...ids])].filter(id => ids.includes(id));
                function move(index: number, offset: number) {
                  const target = index + offset;
                  if (target < 0 || target >= order.length) return;
                  const next = [...order];
                  [next[index], next[target]] = [next[target], next[index]];
                  change("heroWidgetOrder", next);
                }
                return order.map((id, index) => {
                  const label = widgetLabels[id];
                  return (
                    <li key={id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                      <span className="font-medium">{label}</span>
                      <div className="ml-auto flex flex-wrap items-center gap-1">
                        <select aria-label={label + " placement"} className="rounded-md border bg-background p-2" value={settings.heroWidgets?.[id] ?? "default"}
                  onChange={event => {
                    const next = { ...settings.heroWidgets };
                    if (event.target.value === "default") delete next[id];
                    else next[id] = event.target.value as "left" | "right" | "hidden";
                    change("heroWidgets", next);
                  }}>
                  <option value="default">Default position</option><option value="left">Left</option>
                  <option value="right">Right</option><option value="hidden">Hidden</option>
                </select>
                        <Button type="button" variant="ghost" size="icon" aria-label={"Move " + label + " up"} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" className="size-4" /></Button>
                        <Button type="button" variant="ghost" size="icon" aria-label={"Move " + label + " down"} disabled={index === order.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" className="size-4" /></Button>
                      </div>
                    </li>
                  );
                });
              })()}
            </ol>
          </section>
          <section hidden={activeTab !== "Winter theme"} data-settings-tab="Winter theme">
            {activeTab === "Winter theme" && <WinterSettings value={settings.winterTheme ?? defaultWinterTheme} avatarSrc={settings.profileImageUrl ?? defaultSiteSettings.profileImageUrl ?? "/aman-avatar.webp"} onChange={(theme) => change("winterTheme", theme)} />}
          </section>
          <section hidden={activeTab !== "Footer"} data-settings-tab="Footer" className="space-y-4">
            <h3 className="font-semibold">Page appearance</h3>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={settings.showBackLink !== false} onChange={event => change("showBackLink", event.target.checked)} />
              Show the back navigation link on public pages
            </label>
            {settings.siteDesign !== "classic" && ([["studioRole", "Studio headline"], ["studioIntro", "Studio introduction"], ["studioBuilding", "What you are building, in a few words"]] as const).map(([key, label]) => (
              <label key={key} className="block text-sm font-medium">
                {label}
                <input className={inputClass} maxLength={500} value={settings[key] ?? studioCopy[key]} onChange={event => change(key, event.target.value)} />
              </label>
            ))}
            {settings.siteDesign !== "classic" && <div className="grid gap-4 sm:grid-cols-2">
              {([["xFollowing", "X following", "64"], ["xFollowers", "X followers", "1.3K"]] as const).map(([key, label, example]) => (
                <label key={key} className="block text-sm font-medium">{label}
                  <input className={inputClass} maxLength={12} value={settings[key] ?? ""} placeholder={example} onChange={event => change(key, event.target.value)} />
                </label>
              ))}
            </div>}
            {settings.siteDesign !== "classic" && <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={settings.openToWork !== false} onChange={event => change("openToWork", event.target.checked)} />
              Say that I am open to work on the home page
            </label>}
            <label className="block text-sm font-medium">
              Site background
              <select className="mt-1 block w-full rounded-md border bg-background p-2" value={settings.siteBackground ?? "glyph"}
                onChange={event => change("siteBackground", event.target.value as "glyph" | "plain" | "gradient" | "arc-bands")}>
                <option value="glyph">Animated characters</option>
                <option value="plain">Plain theme background</option>
                <option value="gradient">Soft color gradient</option>
                <option value="arc-bands">Arc Bands</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              “A peek under the hood” section
              <select className="mt-1 block w-full rounded-md border bg-background p-2"
                value={footer.mode}
                onChange={event => change("footerVisibility", { ...footer, mode: event.target.value as FooterVisibility["mode"] })}>
                <option value="all">Show everywhere</option>
                <option value="none">Hide everywhere</option>
                <option value="include">Show only on selected pages</option>
                <option value="exclude">Hide on selected pages</option>
              </select>
            </label>
            {(footer.mode === "include" || footer.mode === "exclude") && (
              <label className="block text-sm font-medium">
                Page paths
                <FormTextarea className={inputClass} rows={5} value={footer.paths.join("\n")}
                  placeholder={"/\n/writing\n/projects/zappa"}
                  onChange={event => change("footerVisibility", { ...footer, paths: event.target.value.split("\n") })} />
                <span className="text-xs text-muted-foreground">Add one path per line. Use / for the homepage. Paths match individual pages.</span>
              </label>
            )}
            <WormSettings value={settings.footerWorm ?? defaultFooterWorm} onChange={worm => change("footerWorm", worm)} />
          </section>
        </CardContent></Card>
    </form>
  );
}
