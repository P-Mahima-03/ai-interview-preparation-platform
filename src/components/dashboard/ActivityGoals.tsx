import { useActivityGoals } from "@/hooks/use-activity-goals";
import { summarizeActivity, type ActivityDay } from "@/lib/activity-summary";
import { goalPercent } from "@/lib/activity-goals";
export function ActivityGoals({ userId, days }: { userId: string; days: ActivityDay[] }) {
  const { goals, update, ready, error } = useActivityGoals(userId);
  const summary = summarizeActivity(days);
  return (
    <section className="mt-6 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Weekly consistency goals</h2>
      <p className="text-sm text-muted-foreground">
        Based on completed questions and recorded mock minutes over the last seven days.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {(
          [
            {
              name: "Mock minutes",
              key: "minutes",
              value: summary.minutes,
              options: [15, 30, 60, 90, 120, 180, 240, 300, 600],
            },
            {
              name: "Active days",
              key: "days",
              value: summary.activeDays,
              options: [1, 2, 3, 4, 5, 6, 7],
            },
          ] as const
        ).map((item) => (
          <div key={item.key} className="rounded border p-3">
            <label className="flex items-center justify-between gap-2 text-sm">
              {item.name}
              <select
                disabled={!ready}
                className="rounded border bg-background p-1"
                value={goals[item.key]}
                onChange={(e) => update({ ...goals, [item.key]: Number(e.target.value) })}
              >
                {Array.from(new Set([...item.options, goals[item.key]]))
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <option key={n}>{n}</option>
                  ))}
              </select>
            </label>
            <p className="mt-2 text-lg font-bold">
              {item.value} / {goals[item.key]}
            </p>
            <progress
              aria-label={item.name}
              className="w-full"
              max={100}
              value={goalPercent(item.value, goals[item.key])}
            />
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm">
        Average questions per day: {summary.averageQuestions.toFixed(1)}
      </p>
      {error && <p role="alert">Goals could not be saved locally.</p>}
    </section>
  );
}
