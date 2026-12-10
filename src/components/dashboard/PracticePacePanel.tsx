import { useState } from "react";
import { practicePace, type PaceDay } from "@/lib/practice-pace";
import { remainingPace } from "@/lib/practice-target";
import { PaceSummary } from "./PaceSummary";
export function PracticePacePanel({ days }: { days: PaceDay[] }) {
  const [target, setTarget] = useState(30);
  const [remaining, setRemaining] = useState(3);
  const result = remainingPace(target, practicePace(days).questions, remaining);
  return (
    <details className="my-5 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Practice pace calculator</summary>
      <p className="my-2 text-sm text-muted-foreground">
        Based on the last seven days. Adjust your hypothetical target and days remaining.
      </p>
      <PaceSummary days={days} />
      <div className="my-3 flex flex-wrap gap-4">
        <label>
          Target questions{" "}
          <input
            className="w-24 rounded border bg-background p-2"
            type="number"
            min={0}
            max={1000}
            value={target}
            onChange={(e) => setTarget(Math.max(0, Math.min(1000, Number(e.target.value) || 0)))}
          />
        </label>
        <label>
          Days remaining{" "}
          <input
            className="w-20 rounded border bg-background p-2"
            type="number"
            min={1}
            max={30}
            value={remaining}
            onChange={(e) => setRemaining(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
          />
        </label>
      </div>
      <p aria-live="polite">
        {result.remaining} more questions · {result.perDay} per day needed
      </p>
    </details>
  );
}
