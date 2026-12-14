"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { maxSponsorAds, sponsorPages, type SponsorPage, type SponsorSettings as Settings } from "@/lib/sponsors";

export function SponsorSettings({ value, onChange }: { value: Settings; onChange: (value: Settings) => void }) {
  function updateAd(id: string, patch: Partial<Settings["ads"][number]>) {
    onChange({ ...value, ads: value.ads.map((ad) => ad.id === id ? { ...ad, ...patch } : ad) });
  }

  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span className="block">Desktop placement</span>
        <select
          className="min-h-10 rounded-md border bg-background px-3"
          value={value.placement}
          onChange={(event) => onChange({ ...value, placement: event.target.value === "top-right" ? "top-right" : "bottom-right" })}
        >
          <option value="top-right">Top right</option>
          <option value="bottom-right">Bottom right</option>
        </select>
      </label>
      <p className="text-sm text-muted-foreground">The rotating sponsor card opens by default on desktop. On smaller screens, visitors open it from the Sponsors icon in the bottom dock.</p>
      {value.ads.map((ad, index) => (
        <fieldset key={ad.id} className="space-y-3 rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">Sponsor {index + 1}</legend>
          <label className="block space-y-1 text-sm">
            <span>Name</span>
            <Input required maxLength={60} value={ad.name} onChange={(event) => updateAd(ad.id, { name: event.target.value })} />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Destination link</span>
            <Input required inputMode="url" maxLength={2048} value={ad.href} onChange={(event) => updateAd(ad.id, { href: event.target.value })} />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Logo URL (optional)</span>
            <Input inputMode="url" maxLength={2048} value={ad.logoUrl} onChange={(event) => updateAd(ad.id, { logoUrl: event.target.value })} />
            <span className="block text-xs text-muted-foreground">Leave blank to use the destination site’s favicon.</span>
          </label>
          <label className="block space-y-1 text-sm">
            <span>Description</span>
            <Textarea required maxLength={180} rows={3} value={ad.description} onChange={(event) => updateAd(ad.id, { description: event.target.value })} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="block">Show on</span>
            <select className="min-h-10 rounded-md border bg-background px-3" value={Array.isArray(ad.pages) ? "selected" : "all"} onChange={(event) => updateAd(ad.id, { pages: event.target.value === "all" ? "all" : ["/"] })}>
              <option value="all">All public pages</option>
              <option value="selected">Selected pages</option>
            </select>
          </label>
          {Array.isArray(ad.pages) && (
            <fieldset className="rounded-md border p-3">
              <legend className="px-1 text-sm">Pages and their detail pages</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.entries(sponsorPages) as [SponsorPage, string][]).map(([page, label]) => {
                  const pages = Array.isArray(ad.pages) ? ad.pages : [];
                  return <label key={page} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-foreground" checked={pages.includes(page)} onChange={(event) => updateAd(ad.id, { pages: event.target.checked ? [...pages, page] : pages.filter((entry) => entry !== page) })} />
                    {label}
                  </label>;
                })}
              </div>
            </fieldset>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-foreground" checked={ad.enabled} onChange={(event) => updateAd(ad.id, { enabled: event.target.checked })} />
              Enabled
            </label>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange({ ...value, ads: value.ads.filter((item) => item.id !== ad.id) })}>
              Remove sponsor {index + 1}
            </Button>
          </div>
        </fieldset>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={value.ads.length >= maxSponsorAds}
        onClick={() => onChange({ ...value, ads: [...value.ads, { id: crypto.randomUUID(), name: "", description: "", href: "", logoUrl: "", enabled: true }] })}
      >
        Add sponsor
      </Button>
    </div>
  );
}
