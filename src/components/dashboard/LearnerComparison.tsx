import { useState } from "react";
import { type CompareLearner } from "@/lib/learner-comparison";
import { rankPosition } from "@/lib/rank-percentile";
import { ComparisonMetrics } from "./ComparisonMetrics";
export function LearnerComparison({ rows }: { rows: CompareLearner[] }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const first = rows.find((r) => r.id === a) ?? rows[0];
  const second = rows.find((r) => r.id === b) ?? rows[1];
  if (!first || !second) return null;
  return (
    <details className="mb-5 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Compare learners</summary>
      <p className="my-2 text-sm text-muted-foreground">
        Compare two learners within the loaded ranking only. Positive values favor the first
        learner.
      </p>
      <div className="my-3 grid gap-3 sm:grid-cols-2">
        {[
          { value: first.id, set: setA, label: "First learner" },
          { value: second.id, set: setB, label: "Second learner" },
        ].map((field) => (
          <label key={field.label}>
            {field.label}
            <select
              className="block w-full rounded border bg-background p-2"
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
            >
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  #{r.rank} {r.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <ComparisonMetrics first={first} second={second} />
      <p className="mt-2 text-sm">
        First learner ranks at or above {rankPosition(first.rank, rows.length)}% of loaded positions
        (including own rank).
      </p>
    </details>
  );
}
