import { useState } from "react";
import { filterLearners } from "@/lib/leaderboard-search";
import type { RankedLearner } from "@/lib/leaderboard-rank";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export function RankingExplorer({ rows }: { rows: RankedLearner[] }) {
  const [query, setQuery] = useState("");
  const [min, setMin] = useState(0);
  const [onlyMe, setOnlyMe] = useState(false);
  const filtered = filterLearners(rows, query, min, onlyMe);
  const me = rows.find((r) => r.isMe);
  return (
    <section className="mb-6 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Explore rankings</h2>
      <p className="text-sm text-muted-foreground">
        Search the loaded top 100 learners. Equal XP receives equal rank.
      </p>
      <p className="mt-2 text-sm">
        {me
          ? `Your displayed rank: #${me.rank} · ${me.xp} XP`
          : "Your account is not in the loaded rankings."}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Input
          className="max-w-xs"
          aria-label="Search learner name"
          placeholder="Search learner"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label className="text-sm">
          Minimum streak{" "}
          <select
            className="rounded border bg-background p-2"
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
          >
            {[0, 3, 7, 14, 30].map((n) => (
              <option key={n} value={n}>
                {n} days
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1 text-sm">
          <input type="checkbox" checked={onlyMe} onChange={(e) => setOnlyMe(e.target.checked)} />
          My account
        </label>
        <Button
          variant="outline"
          onClick={() => {
            setQuery("");
            setMin(0);
            setOnlyMe(false);
          }}
        >
          Reset
        </Button>
      </div>
      <p className="my-2 text-xs">{filtered.length} results</p>
      <div className="max-h-64 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Learner</th>
              <th>XP</th>
              <th>Streak</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="py-2">#{r.rank}</td>
                <td>
                  {r.name}
                  {r.isMe ? " (you)" : ""}
                </td>
                <td>{r.xp}</td>
                <td>{r.streak}d</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && <p className="p-3 text-sm">No matching learners.</p>}
      </div>
    </section>
  );
}
