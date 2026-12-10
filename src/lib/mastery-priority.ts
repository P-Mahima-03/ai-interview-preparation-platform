import type { MasteryRow } from "./mastery.ts";
export function masteryPriority(rows: MasteryRow[]) {
  return rows
    .filter((r) => r.total > 0 && r.completed < r.total)
    .sort(
      (a, b) =>
        a.percent - b.percent ||
        b.total - b.completed - (a.total - a.completed) ||
        a.name.localeCompare(b.name),
    );
}
