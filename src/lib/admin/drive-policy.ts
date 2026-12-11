/** Limits for the private drive. Storage-provider billing remains account-wide. */
export const MAX_DRIVE_FILE_BYTES = 100_000_000;

/** Three calendar months after trashing, clamped to the last day of the target month. */
export function trashReviewDate(trashedAt: Date): Date {
  if (Number.isNaN(trashedAt.getTime())) throw new Error("Invalid trash date.");
  const result = new Date(trashedAt);
  const originalDay = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + 3);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(originalDay, lastDay));
  return result;
}

/** Review is a reminder only; it never authorizes deletion. */
export function trashReviewDue(trashedAt: Date, now: Date = new Date()): boolean {
  if (Number.isNaN(now.getTime())) throw new Error("Invalid current date.");
  return now.getTime() >= trashReviewDate(trashedAt).getTime();
}
