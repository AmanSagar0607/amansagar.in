export type UploadStep = { stage: "preparing" | "uploading"; part: number };

const megabytes = (bytes: number) => (bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0);

/** Says what is happening to a file, how far along it is, and when it is safe to leave. */
export function UploadProgress({ step, name, bytes, count, onCancel }: {
  step: UploadStep; name: string; bytes: number;
  /** Position in a batch, such as "2 of 5". */
  count?: string;
  onCancel?: () => void;
}) {
  const { stage, part } = step;
  const percent = Math.min(100, Math.round(part * 100));
  const finishing = stage === "uploading" && part >= 1;
  const title = stage === "preparing" ? "Making the video smaller" : finishing ? "Finishing up" : "Uploading";
  const detail = stage === "preparing" ? "Step 1 of 2. The upload starts by itself after this."
    : finishing ? "Sent. Waiting for storage to confirm."
    : part > 0 ? `${megabytes(bytes * part)} of ${megabytes(bytes)} MB sent` : "Starting…";
  return (
    <div className="bg-muted/40 space-y-3 rounded-xl border p-4">
      <div className="flex items-baseline justify-between gap-3">
        {/* Announced once for each stage, not for every percent. */}
        <p role="status" className="font-medium">{title}{count && ` ${count}`}</p>
        <p className="text-lg font-semibold tabular-nums" aria-hidden="true">{percent}%</p>
      </div>
      <div role="progressbar" aria-label={title} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="bg-foreground/15 h-2.5 overflow-hidden rounded-full">
        <span className={`bg-foreground block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${finishing || part === 0 ? "motion-safe:animate-pulse" : ""}`} style={{ width: `${Math.max(3, percent)}%` }} />
      </div>
      <p className="text-muted-foreground text-sm tabular-nums">{detail}</p>
      <p className="text-muted-foreground truncate text-xs">{name} · Keep this page open</p>
      {onCancel && <button type="button" className="min-h-10 rounded-md border px-4 text-sm focus-visible:outline-2" onClick={onCancel}>Cancel</button>}
    </div>
  );
}
