/** Ignore invalid dates and never report an update earlier than publication. */
export function contentModifiedDate(published: unknown, updated?: unknown): string | undefined {
  const validDate = (value: unknown): value is string =>
    typeof value === "string" && value.trim() !== "" && Number.isFinite(Date.parse(value));
  if (!validDate(published)) return validDate(updated) ? updated : undefined;
  return validDate(updated) && Date.parse(updated) >= Date.parse(published)
    ? updated
    : published;
}
