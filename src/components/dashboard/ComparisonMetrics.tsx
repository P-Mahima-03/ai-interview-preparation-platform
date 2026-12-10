import { compareLearners, type CompareLearner } from "@/lib/learner-comparison";
export function ComparisonMetrics({
  first,
  second,
}: {
  first: CompareLearner;
  second: CompareLearner;
}) {
  const diff = compareLearners(first, second);
  return (
    <dl className="grid gap-2 sm:grid-cols-3">
      {[
        ["XP difference", diff.xp],
        ["Streak difference", diff.streak],
        ["Rank advantage", diff.rank],
      ].map(([label, value]) => (
        <div key={label} className="rounded border p-3">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="font-bold">
            {Number(value) > 0 ? "+" : ""}
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
