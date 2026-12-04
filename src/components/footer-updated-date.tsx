/** The same site-wide date is rendered on every public page. */
export function FooterUpdatedDate({ date }: { date?: string }) {
  if (!date) return null;
  return <p>Last updated · <time dateTime={date}>{new Date(date).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Kolkata",
  })}</time></p>;
}
