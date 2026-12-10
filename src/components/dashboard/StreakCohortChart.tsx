export function StreakCohortChart({ groups }: { groups: { label: string; count: number }[] }) {
  const total = groups.reduce((sum, g) => sum + g.count, 0);
  return (
    <div className="space-y-2">
      {groups.map((g) => (
        <div key={g.label}>
          <p>
            {g.label}: {g.count} learners
          </p>
          <progress className="w-full" max={Math.max(1, total)} value={g.count} />
        </div>
      ))}
    </div>
  );
}
