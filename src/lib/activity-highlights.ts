import type { ActivityDay } from "./consistency.ts";
export function activityHighlights(days: ActivityDay[]) {
  const questions = days.reduce((n, d) => n + d.questions, 0);
  const minutes = days.reduce((n, d) => n + d.minutes, 0);
  const best = days.reduce<ActivityDay | undefined>(
    (best, d) =>
      !best ||
      d.questions > best.questions ||
      (d.questions === best.questions && d.minutes > best.minutes)
        ? d
        : best,
    undefined,
  );
  return {
    questions,
    minutes,
    best: best && (best.questions > 0 || best.minutes > 0) ? best : null,
  };
}
