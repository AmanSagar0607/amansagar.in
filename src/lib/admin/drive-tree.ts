import { trashReviewDue } from "./drive-policy";

export interface DriveEntry {
  id: string;
  parentId: string | null;
  name: string;
  kind: "folder" | "file";
  trashedAt: string | null;
}

function validName(name: string): string {
  const value = name.trim();
  if (!value || value.length > 255 || /[\u0000-\u001f\u007f/\\]/.test(value) || value === "." || value === "..")
    throw new Error("Invalid file or folder name.");
  return value;
}

/** Pure metadata changes: callers must authorize and persist atomically. */
export function moveDriveEntry(entries: DriveEntry[], id: string, parentId: string | null): DriveEntry[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const entry = byId.get(id);
  if (!entry || entry.trashedAt) throw new Error("File or folder not found.");
  let current = parentId;
  const visited = new Set<string>();
  while (current !== null) {
    if (current === id || visited.has(current)) throw new Error("Cannot move a folder into itself.");
    visited.add(current);
    const parent = byId.get(current);
    if (!parent || parent.kind !== "folder" || parent.trashedAt) throw new Error("Destination folder not found.");
    current = parent.parentId;
  }
  return entries.map((item) => item.id === id ? { ...item, parentId } : item);
}

export function renameDriveEntry(entries: DriveEntry[], id: string, name: string): DriveEntry[] {
  const entry = entries.find((item) => item.id === id && !item.trashedAt);
  if (!entry) throw new Error("File or folder not found.");
  const cleaned = validName(name);
  return entries.map((item) => item.id === id ? { ...item, name: cleaned } : item);
}

/** A due review prompts the owner; deletion always requires a separate action. */
export function needsTrashReview(entry: DriveEntry, now: Date): boolean {
  return entry.trashedAt !== null && trashReviewDue(new Date(entry.trashedAt), now);
}
