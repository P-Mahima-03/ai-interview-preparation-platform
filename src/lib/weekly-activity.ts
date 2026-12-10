type Completion = { completed_at: string | null };
type Session = Completion & { duration_minutes: number | null };
export function weeklyActivity(completions: Completion[], sessions: Session[], now = new Date()) {
  const days = new Map<string, { day: string; questions: number; minutes: number }>();
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(now);
    date.setDate(date.getDate() - offset);
    days.set(date.toDateString(), {
      day: date.toLocaleDateString("en", { weekday: "short" }),
      questions: 0,
      minutes: 0,
    });
  }
  for (const entry of completions) {
    const day = entry.completed_at && days.get(new Date(entry.completed_at).toDateString());
    if (day) day.questions++;
  }
  for (const entry of sessions) {
    const day = entry.completed_at && days.get(new Date(entry.completed_at).toDateString());
    if (day) day.minutes += Math.max(0, entry.duration_minutes ?? 0);
  }
  return [...days.values()];
}
