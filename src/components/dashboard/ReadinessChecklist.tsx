import { readinessItems, readinessProgress } from "@/lib/interview-readiness";
import { useReadiness } from "@/hooks/use-readiness";
import { Button } from "@/components/ui/button";
export function ReadinessChecklist({ userId }: { userId: string }) {
  const { ids, ready, error, update } = useReadiness(userId);
  const progress = readinessProgress(ids);
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Pre-interview checklist</summary>
      <p className="my-2">
        {progress.count}/{progress.total} ready
      </p>
      <progress className="w-full" value={progress.percent} max={100} />
      {readinessItems.map((item) => (
        <label key={item.id} className="my-2 flex gap-2">
          <input
            type="checkbox"
            disabled={!ready}
            checked={ids.includes(item.id)}
            onChange={(e) =>
              update(e.target.checked ? [...ids, item.id] : ids.filter((id) => id !== item.id))
            }
          />
          {item.text}
        </label>
      ))}
      {error && <p role="alert">Browser storage unavailable. Changes may not persist.</p>}
      <Button variant="outline" disabled={!ready} onClick={() => update([])}>
        Reset checklist
      </Button>
    </details>
  );
}
