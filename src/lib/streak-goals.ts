export function streakGoal(current: number, target: number) {
  const safe = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  const goal = Math.max(1, Math.min(365, safe(target)));
  const days = safe(current);
  return {
    goal,
    days,
    remaining: Math.max(0, goal - days),
    percent: Math.min(100, Math.round((days / goal) * 100)),
  };
}
