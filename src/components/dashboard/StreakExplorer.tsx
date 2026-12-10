import { useState } from "react";
import { streakCohorts } from "@/lib/streak-cohorts";
import { streakGoal } from "@/lib/streak-goals";
import { StreakCohortChart } from "./StreakCohortChart";
export function StreakExplorer({ rows }: { rows: { streak: number; isMe: boolean }[] }) {
  const [target, setTarget] = useState(14);
  const me = rows.find((r) => r.isMe);
  const goal = me ? streakGoal(me.streak, target) : null;
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="font-bold cursor-pointer">Streak distribution and goals</summary>
      <p>Based on the loaded leaderboard only.</p>
      <StreakCohortChart groups={streakCohorts(rows)} />
      {goal ? (
        <>
          <label className="block">
            Target consecutive days{" "}
            <input
              type="number"
              min={1}
              max={365}
              value={target}
              className="border rounded p-2 bg-background"
              onChange={(e) => setTarget(streakGoal(0, Number(e.target.value)).goal)}
            />
          </label>
          <p>{goal.remaining} additional consecutive days needed, assuming the streak continues.</p>
          <progress className="w-full" max={100} value={goal.percent} />
        </>
      ) : (
        <p>Your profile is not in the loaded rankings.</p>
      )}
    </details>
  );
}
