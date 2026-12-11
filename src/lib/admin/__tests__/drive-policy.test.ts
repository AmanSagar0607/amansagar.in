import { MAX_DRIVE_FILE_BYTES, trashReviewDate, trashReviewDue } from "../drive-policy";

test("uses a 100 MB maximum", () => {
  expect(MAX_DRIVE_FILE_BYTES).toBe(100000000);
});

test("clamps three-month review dates and never deletes automatically", () => {
  const date = new Date("2026-11-30T10:00:00Z");
  expect(trashReviewDate(date).toISOString()).toBe("2027-02-28T10:00:00.000Z");
  expect(trashReviewDue(date, new Date("2027-02-28T09:59:59Z"))).toBe(false);
  expect(trashReviewDue(date, new Date("2027-02-28T10:00:00Z"))).toBe(true);
});
