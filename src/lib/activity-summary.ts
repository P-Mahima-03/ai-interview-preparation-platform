export type ActivityDay = { questions: number; minutes: number };
export function summarizeActivity(days: ActivityDay[]) {
  const valid = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0);
  const questions = days.reduce((s, d) => s + valid(d.questions), 0);
  const minutes = days.reduce((s, d) => s + valid(d.minutes), 0);
  const activeDays = days.filter((d) => valid(d.questions) + valid(d.minutes) > 0).length;
  return {
    questions,
    minutes,
    activeDays,
    averageQuestions: days.length ? questions / days.length : 0,
  };
}
