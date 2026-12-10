import { useState } from "react";
import { rubric, normalizeRating } from "@/lib/interview-rubric";
import { summarizeRatings } from "@/lib/rubric-summary";
import { RubricRating } from "./RubricRating";
export function SelfAssessment() {
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const summary = summarizeRatings(ratings);
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="font-bold cursor-pointer">Interview self-assessment</summary>
      <p>
        Rate a rehearsal from 1 (needs work) to 5 (strong). This is your own assessment, not an AI
        score.
      </p>
      {rubric.map((item) => (
        <RubricRating
          key={item.id}
          label={item.label}
          value={ratings[item.id]}
          onChange={(v) => setRatings((old) => ({ ...old, [item.id]: normalizeRating(v) }))}
        />
      ))}
      <p>
        {summary.count}/4 rated ·{" "}
        {summary.count ? summary.average.toFixed(1) + "/5" : "No score yet"}
      </p>
      {summary.weakest.length > 0 && (
        <p>
          Focus on:{" "}
          {rubric
            .filter((item) => summary.weakest.includes(item.id))
            .map((item) => item.label)
            .join(", ")}
        </p>
      )}
      <button className="border rounded p-2" onClick={() => setRatings({})}>
        Reset ratings
      </button>
    </details>
  );
}
