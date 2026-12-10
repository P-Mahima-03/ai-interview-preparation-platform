import type { RankedLearner } from "./leaderboard-rank.ts";
export const xpBands = [
  { label: "0–99", min: 0, max: 99 },
  { label: "100–499", min: 100, max: 499 },
  { label: "500–999", min: 500, max: 999 },
  { label: "1000+", min: 1000, max: Infinity },
];
export function rankingBands(rows: RankedLearner[]) {
  return xpBands.map((b) => ({
    ...b,
    count: rows.filter((r) => r.xp >= b.min && r.xp <= b.max).length,
  }));
}
