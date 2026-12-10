export type MasteryQuestion = { id: string; category_id: string };
export type MasteryRow = {
  id: string;
  name: string;
  total: number;
  completed: number;
  percent: number;
};
export function categoryMastery(
  questions: MasteryQuestion[],
  categories: { id: string; name: string }[],
  completed: ReadonlySet<string>,
): MasteryRow[] {
  const counts = new Map<string, { total: number; completed: number }>();
  for (const q of questions) {
    const row = counts.get(q.category_id) ?? { total: 0, completed: 0 };
    row.total++;
    if (completed.has(q.id)) row.completed++;
    counts.set(q.category_id, row);
  }
  return categories.map((c) => {
    const row = counts.get(c.id) ?? { total: 0, completed: 0 };
    return { ...c, ...row, percent: row.total ? Math.round((100 * row.completed) / row.total) : 0 };
  });
}
