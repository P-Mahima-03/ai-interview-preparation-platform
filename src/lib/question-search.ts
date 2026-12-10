export type SearchQuestion = { id: string; title: string; question: string; difficulty: string };
export function searchQuestions<T extends SearchQuestion>(rows: T[], query: string) {
  const tokens = [...new Set(query.toLowerCase().trim().split(/\s+/).filter(Boolean))];
  return rows.filter((row) =>
    tokens.every((token) => `${row.title} ${row.question}`.toLowerCase().includes(token)),
  );
}
