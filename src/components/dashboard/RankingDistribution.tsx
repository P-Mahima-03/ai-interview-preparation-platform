import { rankingBands } from "@/lib/ranking-bands";
import type { RankedLearner } from "@/lib/leaderboard-rank";
export function RankingDistribution({ rows }: { rows: RankedLearner[] }) {
  return (
    <div className="space-y-2">
      {rankingBands(rows).map((b) => (
        <div key={b.label} className="text-sm">
          <div className="flex justify-between">
            <span>{b.label} XP</span>
            <span>{b.count}</span>
          </div>
          <progress
            className="w-full accent-primary"
            max={Math.max(1, rows.length)}
            value={b.count}
            aria-label={`${b.label} XP: ${b.count} learners`}
          />
        </div>
      ))}
    </div>
  );
}
