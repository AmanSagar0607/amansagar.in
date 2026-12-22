"use client";

import { useEffect, useRef, useState } from "react";
import { uiSounds, renderUiSound } from "@/lib/ui-sounds";
import { Play, Pause } from "@/components/icons";

const categories = ["All", ...new Set(uiSounds.map(sound => sound.category))];
const pageSize = 24;

export function UiSoundLibrary() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [playing, setPlaying] = useState("");
  const [error, setError] = useState("");
  const player = useRef<{ id: string; audio: HTMLAudioElement; url: string } | null>(null);

  function stop() {
    const current = player.current;
    player.current = null;
    if (current) {
      current.audio.pause();
      URL.revokeObjectURL(current.url);
    }
  }

  useEffect(() => stop, []);

  async function preview(sound: (typeof uiSounds)[number]) {
    const current = player.current;
    if (current?.id === sound.id) {
      setError("");
      if (!current.audio.paused) {
        current.audio.pause();
        setPlaying("");
      } else {
        setPlaying(sound.id);
        try { await current.audio.play(); }
        catch {
          if (player.current !== current) return;
          stop();
          setPlaying("");
          setError("Could not preview this sound. You can still download it.");
        }
      }
      return;
    }
    stop();
    setError("");
    setPlaying("");
    const url = URL.createObjectURL(renderUiSound(sound));
    const audio = new Audio(url);
    player.current = { id: sound.id, audio, url };
    setPlaying(sound.id);
    function finish(message = "") {
      if (player.current?.audio !== audio) return;
      stop();
      setPlaying("");
      setError(message);
    }
    audio.onended = () => finish();
    try { await audio.play(); }
    catch { finish("Could not preview this sound. You can still download it."); }
  }

  function download(sound: (typeof uiSounds)[number]) {
    const url = URL.createObjectURL(renderUiSound(sound));
    const link = document.createElement("a");
    link.href = url;
    link.download = sound.id + ".wav";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const matches = uiSounds.filter(sound => (category === "All" || sound.category === category) &&
    (sound.name + " " + sound.category).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <input type="search" aria-label="Search sounds" placeholder="Search sounds" value={query}
          onChange={event => { setQuery(event.target.value); setPage(1); }}
          className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2" />
        <select aria-label="Sound category" value={category}
          onChange={event => { setCategory(event.target.value); setPage(1); }}
          className="rounded-lg border bg-background px-3 py-2">
          {categories.map(item => <option key={item}>{item}</option>)}
        </select>
      </div>
      <p role="status" className="text-sm text-muted-foreground">{matches.length} sounds</p>
      {error && <p role="alert">{error}</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {matches.slice(0, page * pageSize).map(sound => (
          <li key={sound.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
            <div>
              <p className="text-sm font-medium">{sound.name}</p>
              <p className="text-xs text-muted-foreground">{sound.category} · {Math.round(sound.duration * 1000)} ms</p>
            </div>
            <div className="flex flex-wrap gap-1 text-sm">
              <button type="button" onClick={() => void preview(sound)} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border/60 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
                aria-label={(playing === sound.id ? "Pause " : "Play ") + sound.name} aria-pressed={playing === sound.id}>
                {playing === sound.id ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="ml-0.5 size-4" />}
              </button>
              <button type="button" onClick={() => download(sound)} className="rounded-md px-2 py-2 hover:bg-muted"
                aria-label={"Download " + sound.name + " WAV"}>WAV</button>
            </div>
          </li>
        ))}
      </ul>
      {matches.length > page * pageSize &&
        <button type="button" className="rounded-lg border px-4 py-2 hover:bg-muted" onClick={() => setPage(page + 1)}>Show more sounds</button>}
    </div>
  );
}
