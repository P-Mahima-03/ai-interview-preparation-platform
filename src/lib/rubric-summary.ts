export function summarizeRatings(ratings: Record<string, number>) {
  const entries = Object.entries(ratings).filter(
    ([, v]) => Number.isInteger(v) && v >= 1 && v <= 5,
  );
  const average = entries.length ? entries.reduce((sum, [, v]) => sum + v, 0) / entries.length : 0;
  return {
    count: entries.length,
    average,
    weakest: entries.filter(([, v]) => v <= 2).map(([id]) => id),
  };
}
