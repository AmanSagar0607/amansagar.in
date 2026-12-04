import { contentModifiedDate } from "../content-dates";

test("uses publication when the update predates it", () => {
  expect(contentModifiedDate("2026-11-04", "2026-07-07")).toBe("2026-11-04");
});

test("keeps a real later update", () => {
  expect(contentModifiedDate("2026-11-04", "2026-11-05T12:00:00Z"))
    .toBe("2026-11-05T12:00:00Z");
});

test("omits unknown dates instead of fabricating a timestamp", () => {
  expect(contentModifiedDate(undefined)).toBeUndefined();
  expect(contentModifiedDate("", "invalid")).toBeUndefined();
  expect(contentModifiedDate("2026-11-04", "invalid")).toBe("2026-11-04");
});
