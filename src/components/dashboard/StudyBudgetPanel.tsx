import { useState } from "react";
import { studyBudget } from "@/lib/study-budget";
import { allocateStudy } from "@/lib/study-allocation";
import { StudyAllocationTable } from "./StudyAllocationTable";
const labels = ["Technical questions", "Behavioral answers", "Mock interviews", "Revision"];
export function StudyBudgetPanel() {
  const [minutes, setMinutes] = useState(45);
  const [days, setDays] = useState(5);
  const [weights, setWeights] = useState([40, 20, 25, 15]);
  const budget = studyBudget(minutes, days);
  const allocation = allocateStudy(budget.total, weights);
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="font-bold cursor-pointer">Weekly study budget</summary>
      <label className="block my-2">
        Minutes per day{" "}
        <input
          type="number"
          min={0}
          max={720}
          className="border rounded p-2 bg-background"
          value={minutes}
          onChange={(e) => setMinutes(studyBudget(Number(e.target.value), days).daily)}
        />
      </label>
      <label className="block my-2">
        Days per week{" "}
        <input
          type="number"
          min={0}
          max={7}
          className="border rounded p-2 bg-background"
          value={days}
          onChange={(e) => setDays(studyBudget(minutes, Number(e.target.value)).days)}
        />
      </label>
      {labels.map((label, i) => (
        <label key={label} className="block">
          {label}: {weights[i]}
          <input
            className="block w-full"
            type="range"
            min={0}
            max={100}
            value={weights[i]}
            onChange={(e) =>
              setWeights((old) => old.map((v, j) => (j === i ? Number(e.target.value) : v)))
            }
          />
        </label>
      ))}
      <p>{budget.total} minutes available</p>
      {weights.every((w) => w === 0) && <p>Choose at least one practice area to allocate time.</p>}
      <StudyAllocationTable labels={labels} minutes={allocation} />
    </details>
  );
}
