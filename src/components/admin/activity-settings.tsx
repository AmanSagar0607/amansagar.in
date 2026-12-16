"use client";

import { useEffect, useRef, useState } from "react";
import type { Activity } from "@/lib/current-activity";
import { playlistTrackText } from "@/lib/shared-playlist";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ActivitySettings({ value, onChange }: { value: Activity; onChange: (value: Activity) => void }) {
  const [status, setStatus] = useState("Checking connection…");
  const [busy, setBusy] = useState(false);
  const update = (patch: Partial<Activity>) => onChange({ ...value, ...patch });
  const [upload, setUpload] = useState("");
  const [uploading, setUploading] = useState(false);
  const latest = useRef(value);
  latest.current = value;
  async function uploadAudio(file: File) {
    if (file.size > 4 * 1024 * 1024) {
      setUpload("Choose audio up to 4 MiB.");
      return;
    }
    setUploading(true);
    setUpload("Uploading…");
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/pinned-audio", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      onChange({ ...latest.current, music: "pick", url: result.url,
        pick: latest.current.pick || file.name.replace(/\.[^.]+$/, "").slice(0, 100) });
      setUpload("Uploaded. Save settings to pin this song.");
    } catch (error) {
      setUpload(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  async function connection(method: "GET" | "POST" | "DELETE") {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/spotify", { method, cache: "no-store" });
      const result = await response.json();
      if (result.url) window.location.assign(result.url);
      else setStatus(result.status || result.error || "Connection unavailable");
    } catch {
      setStatus("Connection unavailable");
    } finally { setBusy(false); }
  }
  useEffect(() => { void connection("GET"); }, []);
  return (
    <fieldset className="space-y-4 text-sm">
      <legend className="font-semibold">Homepage activity</legend>
      {([["clock", "Show local time beside location"], ["building", "Show Currently building"],
        ["reactive", "Let Pixel Aman type or wear headphones based on activity"]] as const).map(([key, label]) => (
        <label key={key} className="flex items-center gap-2">
          <input type="checkbox" checked={value[key]} onChange={e => update({ [key]: e.target.checked })} />{label}
        </label>
      ))}
      <label className="block">Time zone (IANA)
        <Input value={value.timezone} placeholder="Asia/Kolkata" required maxLength={80} onChange={e => update({ timezone: e.target.value })} />
      </label>
      <label className="block">Music visibility
        <select className="mt-1 block w-full rounded-md border bg-background p-2" value={value.music}
          onChange={e => update({ music: e.target.value as Activity["music"] })}>
          <option value="hidden">Hidden</option>
          <option value="pick">Pinned music</option>
          <option value="apple-live">Live Apple Music via ListenBrainz</option>
          <option value="live">Live Spotify track · Premium required</option>
        </select>
      </label>
      {value.music === "pick" && <>
        <label className="block">Title and artist<Input required maxLength={100} value={value.pick} onChange={e => update({ pick: e.target.value })} /></label>
        <label className="block">Apple Music, Spotify, or uploaded audio link<Input required type="url" value={value.url} onChange={e => update({ url: e.target.value })} /></label>
        <label className="block">Upload audio (MP3, M4A, OGG or WAV, up to 4 MiB)
          <Input type="file" accept=".mp3,.m4a,.ogg,.wav" disabled={uploading} onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void uploadAudio(file);
          }} />
        </label>
        <p role="status">{upload}</p>
      </>}
      {value.music === "apple-live" && <p className="text-muted-foreground">Shares the current Apple Music song from the public ListenBrainz profile amansagar.</p>}
      <label className="block">Playlist link
        <Input type="url" value={value.playlistUrl ?? ""} placeholder="https://music.apple.com/… or https://open.spotify.com/…"
          onChange={e => update({ playlistUrl: e.target.value })} />
      </label>
      {value.playlistUrl && <label className="block text-sm">Tracks shown in Playlist
        <textarea rows={4} maxLength={6000} className="mt-1 block w-full rounded-md border bg-background p-2"
          value={playlistTrackText(value.playlistUrl, value.playlistTracks)}
          onChange={e => update({ playlistTracks: e.target.value })} />
        <span className="text-xs text-muted-foreground">One per line: title | artist | duration</span>
      </label>}
      <p className="text-muted-foreground">Save changes before connecting Spotify. Connecting opens Spotify and leaves this page.</p>
      <div className="flex flex-wrap items-center gap-3">
        <span role="status">Spotify · {status}</span>
        {status === "Setup required" ? <span>Configure server credentials and apply the Spotify migration first.</span> :
          <Button type="button" disabled={busy} onClick={() => connection("POST")}>{status === "Connected" ? "Reconnect" : "Connect Spotify"}</Button>}
        {status === "Connected" && <Button type="button" variant="outline" disabled={busy} onClick={() => connection("DELETE")}>Disconnect</Button>}
      </div>
    </fieldset>
  );
}
