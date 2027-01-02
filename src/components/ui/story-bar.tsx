"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { replyLimits } from "@/lib/stories";

type Reply = { id: string; name: string; text: string; at: string };
type Activity = { likes: number; liked: boolean; replies: Reply[] };

const address = (id: string) => `/api/stories/${encodeURIComponent(id)}`;
const known = new Map<string, Activity>();
const asked = new Map<string, Promise<Activity | undefined>>();

/** Fetches the counts once for each story. Called early, so they are there when the story opens. */
export function loadStory(id: string): Promise<Activity | undefined> {
  let answer = asked.get(id);
  if (!answer) {
    answer = fetch(address(id)).then(async (response) => {
      if (!response.ok) throw new Error();
      const activity = (await response.json()) as Activity;
      known.set(id, activity);
      return activity;
    }).catch(() => { asked.delete(id); return undefined; });
    asked.set(id, answer);
  }
  return answer;
}
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const count = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

/** What this browser has sent, so its owner can see it before it is shown to everyone. */
const mineKey = (id: string) => `story-replies-${id}`;
function readMine(id: string): Reply[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(mineKey(id)) ?? "[]");
    return Array.isArray(list) ? list.filter((item) => typeof item?.text === "string" && typeof item?.at === "string") : [];
  } catch { return []; }
}

/** Like, read comments and write one. The buttons are there from the start, and the counts fill in. */
export function StoryBar({ id, title, onBusy }: { id: string; title: string; onBusy: (busy: boolean) => void }) {
  const [state, setState] = useState<Activity>(() => known.get(id) ?? { likes: 0, liked: false, replies: [] });
  const [loaded, setLoaded] = useState(() => known.has(id));
  const [mine, setMine] = useState<Reply[]>(() => readMine(id));
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [told, setTold] = useState("");
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const url = address(id);

  useEffect(() => {
    let active = true;
    void loadStory(id).then((activity) => {
      if (!active || !activity) return;
      setState(known.get(id) ?? activity);
      setLoaded(true);
    });
    return () => { active = false; };
  }, [id]);
  useEffect(() => { if (loaded) known.set(id, state); }, [id, loaded, state]);
  useEffect(() => { if (open) close.current?.focus(); }, [open]);
  useEffect(() => {
    if (!told) return;
    const timer = setTimeout(() => setTold(""), 3500);
    return () => clearTimeout(timer);
  }, [told]);
  async function send(body: object) {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Could not send. Try again.");
    return data;
  }
  async function like() {
    if (!loaded) return;
    const before = state;
    const liked = !before.liked;
    // Answer the tap at once, and take it back if it could not be saved.
    setState({ ...before, liked, likes: Math.max(0, before.likes + (liked ? 1 : -1)) });
    try {
      const saved = await send({ like: liked });
      setState((current) => ({ ...current, likes: saved.likes, liked: saved.liked }));
    } catch (error) {
      setState((current) => ({ ...current, likes: before.likes, liked: before.liked }));
      setTold(error instanceof Error ? error.message : "Could not save your like.");
    }
  }
  async function reply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await send({ text, website: new FormData(form).get("website") });
      const sent = [{ id: crypto.randomUUID(), name: "You", text: text.trim(), at: new Date().toISOString() }, ...mine].slice(0, 20);
      setMine(sent);
      try { localStorage.setItem(mineKey(id), JSON.stringify(sent)); } catch { /* Storage can be disabled. */ }
      setText("");
      setTold("Sent to Aman. Thank you!");
      (document.activeElement as HTMLElement | null)?.blur();
    } catch (error) {
      setTold(error instanceof Error ? error.message : "Could not send. Try again.");
    }
    setSending(false);
  }
  function toggle(next: boolean) {
    setOpen(next);
    onBusy(next);
    if (!next) opener.current?.focus();
  }

  const waiting = mine.filter((item) => !state.replies.some(({ text: shown }) => shown === item.text));
  const total = state.replies.length + waiting.length;

  return (
    <div className="story-bar">
      <button type="button" className="story-like" aria-disabled={!loaded} aria-pressed={state.liked} aria-label={`Like ${title}, ${state.likes} ${state.likes === 1 ? "like" : "likes"}`} onClick={() => void like()}>
        <svg viewBox="0 0 24 24" {...line} aria-hidden="true"><path d="M12 20.3C6.5 16.4 3 13.2 3 9.1A4.9 4.9 0 0 1 7.9 4.2c1.7 0 3.2.9 4.1 2.3.9-1.4 2.4-2.3 4.1-2.3A4.9 4.9 0 0 1 21 9.1c0 4.1-3.5 7.3-9 11.2Z" /></svg>
        {state.likes > 0 && count.format(state.likes)}
      </button>
      <button ref={opener} type="button" aria-expanded={open} aria-label={`Comments, ${total}`} onClick={() => toggle(true)}>
        <svg viewBox="0 0 24 24" {...line} aria-hidden="true"><path d="M20.5 20.5 19 16.2A8.8 8.8 0 1 0 16.2 19Z" /></svg>
        {total > 0 && count.format(total)}
      </button>
      <form onSubmit={(event) => void reply(event)}>
        <input name="text" value={text} maxLength={replyLimits.text} autoComplete="off" enterKeyHint="send" aria-label={`Reply to ${title}`} placeholder="Reply to Aman…"
          onChange={(event) => setText(event.target.value)} onFocus={() => onBusy(true)} onBlur={() => onBusy(false)} />
        <label className="story-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <button type="submit" aria-label="Send reply" disabled={!text.trim() || sending} onPointerDown={(event) => event.preventDefault()}>
          <svg viewBox="0 0 24 24" {...line} aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.6 18-3.9-7.5L3 9.6Z" /></svg>
        </button>
      </form>
      <p role="status" className={told ? "story-told" : "sr-only"}>{told}</p>
      {open && <div className="story-drawer" role="group" aria-label="Comments" onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); toggle(false); } }}>
        <header>Comments<button ref={close} type="button" aria-label="Close comments" onClick={() => toggle(false)}><svg viewBox="0 0 24 24" {...line} aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></header>
        {total ? <ul>
          {waiting.map((item) => <li key={item.id} data-waiting=""><span>You · waiting for Aman to show it</span>{item.text}</li>)}
          {state.replies.map((item) => <li key={item.id}><span>{item.name || "Visitor"} · {day.format(new Date(item.at))}</span>{item.text}</li>)}</ul>
          : <p>No comments yet. Be the first: Aman reads each one before it appears here.</p>}
      </div>}
    </div>
  );
}
