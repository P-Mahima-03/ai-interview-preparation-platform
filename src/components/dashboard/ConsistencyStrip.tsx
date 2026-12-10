import type { ActivityDay } from "@/lib/consistency";
export function ConsistencyStrip({ days }: { days: ActivityDay[] }) {
  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((d, i) => (
        <div key={i} className="text-center text-xs">
          <div
            className={`mx-auto mb-1 size-6 rounded ${d.questions || d.minutes ? "bg-primary" : "bg-muted"}`}
            role="img"
            aria-label={`${d.day}: ${d.questions} questions, ${d.minutes} minutes`}
            title={`${d.questions} questions, ${d.minutes} minutes`}
          />
          {d.day}
        </div>
      ))}
    </div>
  );
}
