import type { RankedLearner } from "@/lib/leaderboard-rank";
import { rankingComparison } from "@/lib/ranking-comparison";
import { RankingDistribution } from "./RankingDistribution";
export function RankingInsights({ rows }: { rows: RankedLearner[] }) {
  const comparison = rankingComparison(rows);
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">XP distribution and rank comparison</summary>
      <p className="my-2 text-sm text-muted-foreground">
        Based on {rows.length} loaded learners, not the entire user population.
      </p>
      <RankingDistribution rows={rows} />
      {comparison && (
        <p className="mt-3 text-sm">
          {comparison.ahead} learners ahead · {comparison.tied} others tied ·{" "}
          {comparison.gap === null
            ? "No higher loaded score"
            : `${comparison.gap} XP to tie the next higher score`}
        </p>
      )}
    </details>
  );
}
