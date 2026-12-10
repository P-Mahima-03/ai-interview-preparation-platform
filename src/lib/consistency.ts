export type ActivityDay = { day: string; questions: number; minutes: number };
export function consistency(days: ActivityDay[]) {
  const active = days.map((d) => d.questions > 0 || d.minutes > 0);
  let streak = 0;
  for (let i = active.length - 1; i >= 0 && active[i]; i--) streak++;
  return {
    activeDays: active.filter(Boolean).length,
    streak,
    percent: days.length ? Math.round((100 * active.filter(Boolean).length) / days.length) : 0,
  };
}
