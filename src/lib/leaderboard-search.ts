import type { RankedLearner } from "./leaderboard-rank";
export function filterLearners(
  rows: RankedLearner[],
  query: string,
  minStreak: number,
  onlyMe: boolean,
) {
  const term = query.trim().toLocaleLowerCase();
  return rows.filter(
    (r) =>
      (!onlyMe || r.isMe) &&
      r.streak >= minStreak &&
      (!term || r.name.toLocaleLowerCase().includes(term)),
  );
}
