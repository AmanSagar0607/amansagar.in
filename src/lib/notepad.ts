export type NotepadSettings = {
  enabled: boolean;
  title: string;
  note: string;
  author: string;
  checklist: { text: string; done: boolean }[];
};

export const defaultNotepad: NotepadSettings = {
  enabled: true,
  title: "A work in progress",
  note: "This site grows with the things I build and learn.",
  author: "",
  checklist: [],
};

export function validateNotepad(input: unknown): NotepadSettings {
  if (input === undefined) return defaultNotepad;
  const settings = input as NotepadSettings;
  if (!settings || typeof settings.enabled !== "boolean" ||
    typeof settings.title !== "string" || !settings.title.trim() || settings.title.length > 80 ||
    typeof settings.note !== "string" || settings.note.length > 2000 ||
    typeof settings.author !== "string" || settings.author.length > 100 ||
    !Array.isArray(settings.checklist) || settings.checklist.length > 12)
    throw new Error("Enter a valid Notepad title, note, and checklist.");

  const checklist = settings.checklist.map((item) => {
    if (!item || typeof item.text !== "string" || item.text.length > 140 || typeof item.done !== "boolean")
      throw new Error("Notepad checklist entries must be 140 characters or fewer.");
    return { text: item.text.trim(), done: item.done };
  }).filter((item) => item.text);
  return { enabled: settings.enabled, title: settings.title.trim(), note: settings.note.trim(), author: settings.author.trim(), checklist };
}
