import type { RankedLearner } from "./leaderboard-rank.ts";
export function rankingComparison(rows: RankedLearner[]) {
  const me = rows.find((r) => r.isMe);
  if (!me) return null;
  const above = rows.filter((r) => r.xp > me.xp);
  const target = above.length ? Math.min(...above.map((r) => r.xp)) : null;
  return {
    rank: me.rank,
    ahead: above.length,
    tied: rows.filter((r) => r.xp === me.xp).length - 1,
    gap: target === null ? null : target - me.xp,
  };
}
