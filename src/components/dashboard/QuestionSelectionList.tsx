import type { SearchQuestion } from "@/lib/question-search";
export function QuestionSelectionList({
  rows,
  ids,
  onToggle,
}: {
  rows: SearchQuestion[];
  ids: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <ul className="max-h-64 overflow-auto space-y-2">
      {rows.map((row) => (
        <li key={row.id}>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={ids.includes(row.id)}
              disabled={!ids.includes(row.id) && ids.length >= 20}
              onChange={() => onToggle(row.id)}
            />
            <span>
              {row.title} <small>({row.difficulty})</small>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
