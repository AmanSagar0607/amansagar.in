export function NewBadge({ label = "New" }: { label?: string }) {
  return (
    <span className="shrink-0 rounded-full border border-foreground/10 bg-muted px-1.5 py-0.5 text-[0.6rem] leading-none font-medium tracking-wide text-foreground uppercase">
      {label}
    </span>
  );
}
