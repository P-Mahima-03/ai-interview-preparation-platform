export function rankPosition(rank: number, count: number) {
  if (count < 1 || rank < 1 || rank > count) return null;
  return Math.round(((count - rank + 1) / count) * 100);
}
