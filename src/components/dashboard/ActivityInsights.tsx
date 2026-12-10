import { consistency, type ActivityDay } from "@/lib/consistency";
import { activityHighlights } from "@/lib/activity-highlights";
import { ConsistencyStrip } from "./ConsistencyStrip";
export function ActivityInsights({ days }: { days: ActivityDay[] }) {
  const c = consistency(days);
  const h = activityHighlights(days);
  return (
    <section className="mt-6 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Seven-day insights</h2>
      <div className="my-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Active days", `${c.activeDays}/${days.length}`],
          ["Current streak in window", `${c.streak}d`],
          ["Questions", h.questions],
          ["Mock minutes", h.minutes],
        ].map(([label, value]) => (
          <div key={label} className="rounded border p-2">
            <p className="text-xs text-muted-foreground">{label}</p>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <ConsistencyStrip days={days} />
      <p className="mt-3 text-sm text-muted-foreground">
        {h.best
          ? `Most questions completed: ${h.best.day} (${h.best.questions}); ties use mock minutes.`
          : "No recorded practice in this period."}
      </p>
    </section>
  );
}
