"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ManagedSkill } from "@/lib/skills-data";

const fields = [
  ["title", "Title", 160],
  ["slug", "URL slug", 100],
  ["description", "Description", 600],
  ["sourceUrl", "Source URL", 2048],
  ["installCommand", "Install command", 2000],
] as const;

export function SkillsScreen({ initial }: { initial: ManagedSkill[] }) {
  const [skills, setSkills] = useState(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [refreshWarning, setRefreshWarning] = useState(false);
  const [error, setError] = useState("");
  const ordered = [...skills].sort((a, b) => a.position - b.position);

  function replace(next: ManagedSkill[]) {
    setSkills(next.map((skill, position) => ({ ...skill, position })));
    setSaved(false);
    setRefreshWarning(false);
    setError("");
  }

  function update(index: number, changes: Partial<ManagedSkill>) {
    replace(ordered.map((skill, row) => row === index ? { ...skill, ...changes } : skill));
  }

  function move(index: number, offset: number) {
    const destination = index + offset;
    if (destination < 0 || destination >= ordered.length) return;
    [ordered[index], ordered[destination]] = [ordered[destination], ordered[index]];
    replace(ordered);
    setEditing(editing === index ? destination : editing === destination ? index : editing);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "skills", record: ordered }),
      });
      const result: { result?: ManagedSkill[]; error?: string; revalidated?: boolean } = await response.json();
      if (!response.ok || !Array.isArray(result.result)) throw new Error(result.error || "Could not save skills.");
      setSkills(result.result);
      setRefreshWarning(result.revalidated !== true);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save skills.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Skills</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage drafts, published skills, and the order they appear on your site.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={saving || ordered.length >= 100} type="button" variant="outline" onClick={() => {
            replace([...ordered, { title: "", slug: "", description: "", sourceUrl: "", installCommand: "", markdown: "", position: ordered.length, published: false }]);
            setEditing(ordered.length);
          }}>Add skill</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save skills"}</Button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {saved && <p role="status" className="text-sm text-muted-foreground">{refreshWarning ? "Skills saved, but public pages could not be refreshed." : "Skills saved."}</p>}
      {ordered.length === 0 && <p className="text-sm text-muted-foreground">No skills yet.</p>}
      <fieldset disabled={saving}>
      <ol className="space-y-3">
        {ordered.map((skill, index) => (
          <li key={index} className="rounded-lg border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">{index + 1}. {skill.title || "New skill"}</span>
              <div className="flex items-center gap-1">
                <Button type="button" size="icon" variant="ghost" aria-label={`Move skill ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" /></Button>
                <Button type="button" size="icon" variant="ghost" aria-label={`Move skill ${index + 1} down`} disabled={index === ordered.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" /></Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => {
                  if (window.confirm(`Remove ${skill.title || "this skill"}? The removal applies when you save skills.`)) {
                    replace(ordered.filter((_, row) => row !== index));
                    setEditing(editing === index || editing === null ? null : editing > index ? editing - 1 : editing);
                  }
                }}>Delete</Button>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" aria-expanded={editing === index} onClick={() => setEditing(editing === index ? null : index)}>{editing === index ? "Close editor" : "Edit skill"}</Button>
            {editing === index && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {fields.map(([key, label, maxLength]) => (
                  <label key={key} className="space-y-1 text-sm">
                    <span>{label}</span>
                    <Input value={skill[key]} maxLength={maxLength} type={key === "sourceUrl" ? "url" : "text"} required={key !== "installCommand" && key !== "sourceUrl"} pattern={key === "slug" ? "[a-z0-9]+(?:-[a-z0-9]+)*" : undefined} onChange={(event) => update(index, { [key]: event.target.value })} />
                  </label>
                ))}
                <label className="space-y-1 text-sm sm:col-span-2">
                  <span>Skill content (Markdown)</span>
                  <Textarea required maxLength={50000} rows={12} className="font-mono" value={skill.markdown} onChange={(event) => update(index, { markdown: event.target.value })} />
                </label>
              </div>
            )}
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={skill.published} onChange={(event) => update(index, { published: event.target.checked })} />
              Published
            </label>
          </li>
        ))}
      </ol>
      </fieldset>
    </form>
  );
}
