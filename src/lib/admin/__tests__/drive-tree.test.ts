import { moveDriveEntry, needsTrashReview, renameDriveEntry, type DriveEntry } from "../drive-tree";

const entries: DriveEntry[] = [
  { id: "a", parentId: null, name: "A", kind: "folder", trashedAt: null },
  { id: "b", parentId: "a", name: "B", kind: "folder", trashedAt: null },
  { id: "c", parentId: "b", name: "C.pdf", kind: "file", trashedAt: null },
];

test("moves files without changing their identity and prevents folder cycles", () => {
  expect(moveDriveEntry(entries, "c", "a")[2]).toMatchObject({ id: "c", parentId: "a", name: "C.pdf" });
  expect(() => moveDriveEntry(entries, "a", "b")).toThrow("Cannot move");
  expect(() => moveDriveEntry(entries, "a", "c")).toThrow("Destination folder");
});

test("validates names and flags review without removing data", () => {
  expect(renameDriveEntry(entries, "c", " Resume.pdf ")[2].name).toBe("Resume.pdf");
  expect(() => renameDriveEntry(entries, "c", "../secret")).toThrow();
  expect(needsTrashReview({ ...entries[2], trashedAt: "2026-01-31T00:00:00Z" }, new Date("2026-04-30T00:00:00Z"))).toBe(true);
});
