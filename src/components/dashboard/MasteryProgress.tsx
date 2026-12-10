import type { MasteryRow } from "@/lib/mastery";
export function MasteryProgress({
  row,
  onSelect,
}: {
  row: MasteryRow;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(row.id)}
      className="w-full rounded-lg border p-3 text-left hover:bg-secondary"
      aria-label={`Practice ${row.name}`}
    >
      <div className="flex justify-between gap-2 text-sm">
        <strong>{row.name}</strong>
        <span>
          {row.completed}/{row.total}
        </span>
      </div>
      <progress
        className="mt-2 w-full accent-primary"
        max={100}
        value={row.percent}
        aria-label={`${row.name} completion`}
      />
      <span className="text-xs text-muted-foreground">{row.percent}% complete</span>
    </button>
  );
}
