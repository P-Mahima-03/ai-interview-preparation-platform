export type Review = { id: string; due: number; interval: number; repetitions: number };
export type Rating = "again" | "hard" | "good";
const DAY = 86400000;
export function rateReview(
  id: string,
  previous: Review | undefined,
  rating: Rating,
  now = Date.now(),
): Review {
  const old = previous?.interval ?? 0;
  const interval =
    rating === "again"
      ? 0
      : rating === "hard"
        ? Math.min(90, Math.max(1, Math.ceil(old * 1.3)))
        : Math.min(90, Math.max(2, old * 2));
  return {
    id,
    interval,
    due: now + (interval === 0 ? 10 * 60000 : interval * DAY),
    repetitions: rating === "again" ? 0 : (previous?.repetitions ?? 0) + 1,
  };
}
export function dueReviews(reviews: Review[], now = Date.now()) {
  return reviews
    .filter((r) => r.due <= now)
    .sort((a, b) => a.due - b.due || a.id.localeCompare(b.id));
}
