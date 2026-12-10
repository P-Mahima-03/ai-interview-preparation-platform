import { practicePace, type PaceDay } from "@/lib/practice-pace";
export function PaceSummary({ days }: { days: PaceDay[] }) {
  const pace = practicePace(days);
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        ["Questions per day", pace.dailyQuestions.toFixed(1)],
        ["Mock minutes per day", pace.dailyMinutes.toFixed(1)],
        ["Active days", `${pace.active}/${days.length}`],
      ].map(([name, value]) => (
        <div key={name} className="rounded-xl border p-3">
          <p className="text-sm text-muted-foreground">{name}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  );
}
