export type PaceDay = { questions: number; minutes: number };
export function practicePace(days: PaceDay[]) {
  const questions = days.reduce((sum, d) => sum + Math.max(0, d.questions), 0);
  const minutes = days.reduce((sum, d) => sum + Math.max(0, d.minutes), 0);
  const active = days.filter((d) => d.questions > 0 || d.minutes > 0).length;
  return {
    questions,
    minutes,
    active,
    dailyQuestions: days.length ? questions / days.length : 0,
    dailyMinutes: days.length ? minutes / days.length : 0,
  };
}
