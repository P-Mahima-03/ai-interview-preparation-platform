import { categoryMastery, type MasteryQuestion } from "@/lib/mastery";
import { masteryPriority } from "@/lib/mastery-priority";
import { MasteryProgress } from "./MasteryProgress";
export function MasteryPanel({
  questions,
  categories,
  completed,
  onSelect,
}: {
  questions: MasteryQuestion[];
  categories: { id: string; name: string }[];
  completed: ReadonlySet<string>;
  onSelect: (id: string) => void;
}) {
  const rows = categoryMastery(questions, categories, completed);
  const next = masteryPriority(rows)[0];
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Category mastery</summary>
      <p className="my-2 text-sm text-muted-foreground">
        {next
          ? `Suggested focus: ${next.name}`
          : "No unfinished categories in the loaded questions."}
      </p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rows
          .filter((r) => r.total > 0)
          .map((row) => (
            <MasteryProgress key={row.id} row={row} onSelect={onSelect} />
          ))}
      </div>
    </details>
  );
}
