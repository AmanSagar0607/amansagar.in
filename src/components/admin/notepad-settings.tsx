"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { NotepadSettings as Note } from "@/lib/notepad";

export function NotepadSettings({ value, onChange }: { value: Note; onChange: (value: Note) => void }) {
  const update = (patch: Partial<Note>) => onChange({ ...value, ...patch });

  return (
    <fieldset className="space-y-3 rounded-xl border p-4">
      <legend className="px-1 text-sm font-medium">Notepad</legend>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={value.enabled} onChange={(event) => update({ enabled: event.target.checked })} />
        Show Notepad on the homepage
      </label>
      <label className="grid gap-1 text-sm">
        Note title
        <Input required maxLength={80} value={value.title} onChange={(event) => update({ title: event.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        Note
        <Textarea rows={4} maxLength={2000} value={value.note} onChange={(event) => update({ note: event.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        Author (optional)
        <Input maxLength={100} value={value.author} onChange={(event) => update({ author: event.target.value })} />
      </label>
      <div className="space-y-2">
        {value.checklist.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input type="checkbox" aria-label={`Complete task ${index + 1}`} checked={item.done}
              onChange={(event) => update({ checklist: value.checklist.map((task, i) => i === index ? { ...task, done: event.target.checked } : task) })} />
            <Input aria-label={`Task ${index + 1}`} placeholder="Checklist item" maxLength={140} value={item.text}
              onChange={(event) => update({ checklist: value.checklist.map((task, i) => i === index ? { ...task, text: event.target.value } : task) })} />
            <Button type="button" variant="ghost" size="sm" aria-label={`Remove task ${index + 1}`}
              onClick={() => update({ checklist: value.checklist.filter((_, i) => i !== index) })}>Remove</Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" disabled={value.checklist.length >= 12}
          onClick={() => update({ checklist: [...value.checklist, { text: "", done: false }] })}>Add checklist item</Button>
      </div>
    </fieldset>
  );
}
