export function studyBudget(minutes: number, days: number) {
  const daily = Number.isFinite(minutes) ? Math.max(0, Math.min(720, Math.floor(minutes))) : 0;
  const count = Number.isFinite(days) ? Math.max(0, Math.min(7, Math.floor(days))) : 0;
  return { daily, days: count, total: daily * count };
}
