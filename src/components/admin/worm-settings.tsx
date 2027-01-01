import { wormPauses, type FooterWorm } from "@/lib/footer-worm";

const pauseNames: Record<FooterWorm["pause"], string> = { 3: "Very often", 6: "Often", 20: "Now and then", 60: "Rarely" };
const selectClass = "mt-1 block w-full rounded-md border bg-background p-2";

export function WormSettings({ value, onChange }: { value: FooterWorm; onChange: (value: FooterWorm) => void }) {
  const set = <K extends keyof FooterWorm>(key: K, next: FooterWorm[K]) => onChange({ ...value, [key]: next });

  return (
    <fieldset className="space-y-3 border-t pt-4">
      <legend className="font-semibold">Footer sandworm</legend>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={value.enabled} onChange={event => set("enabled", event.target.checked)} />
        Let sandworms surface from the footer dunes
      </label>
      {value.enabled && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm font-medium">
              How many
              <select className={selectClass} value={value.count} onChange={event => set("count", event.target.value as FooterWorm["count"])}>
                <option value="random">Random (1 to 3, up to 2 on phones)</option>
                <option value="1">One</option>
                <option value="2">Two</option>
                <option value="3">Three</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Size
              <select className={selectClass} value={value.size} onChange={event => set("size", event.target.value as FooterWorm["size"])}>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
                <option value="random">Random</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              How often
              <select className={selectClass} value={value.pause} onChange={event => set("pause", Number(event.target.value) as FooterWorm["pause"])}>
                {wormPauses.map(pause => <option key={pause} value={pause}>{pauseNames[pause]} ({pause}s quiet)</option>)}
              </select>
            </label>
          </div>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={value.tapToCall} onChange={event => set("tapToCall", event.target.checked)} />
            Visitors can tap the sand to call one
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={value.rider !== false} onChange={event => set("rider", event.target.checked)} />
            A hooded rider stands on the leading worm
          </label>
        </>
      )}
    </fieldset>
  );
}
