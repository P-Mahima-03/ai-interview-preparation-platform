export type ActivityGoals = { minutes: number; days: number };
export const defaultGoals: ActivityGoals = { minutes: 60, days: 4 };
export function parseActivityGoals(raw: string | null): ActivityGoals {
  try {
    const g = JSON.parse(raw ?? "null");
    if (
      g &&
      Number.isInteger(g.minutes) &&
      g.minutes >= 10 &&
      g.minutes <= 600 &&
      Number.isInteger(g.days) &&
      g.days >= 1 &&
      g.days <= 7
    )
      return { minutes: g.minutes, days: g.days };
  } catch {
    /* malformed storage */
  }
  return { ...defaultGoals };
}
export function goalPercent(value: number, goal: number) {
  return goal > 0 ? Math.round(Math.min(100, Math.max(0, (value / goal) * 100))) : 0;
}
