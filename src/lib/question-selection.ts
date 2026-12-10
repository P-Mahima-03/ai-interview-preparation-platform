export function toggleSelection(ids: string[], id: string, limit = 20) {
  if (ids.includes(id)) return ids.filter((value) => value !== id);
  return ids.length >= limit ? ids : [...ids, id];
}
export function selectedQuestions<T extends { id: string }>(rows: T[], ids: string[]) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [row] : [];
  });
}
