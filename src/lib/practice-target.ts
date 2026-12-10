export function remainingPace(target: number, completed: number, remainingDays: number) {
  const remaining = Math.max(0, Math.ceil(target - completed));
  return { remaining, perDay: remainingDays > 0 ? Math.ceil(remaining / remainingDays) : null };
}
