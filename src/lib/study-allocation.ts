export function allocateStudy(total: number, weights: number[]) {
  const safe = Number.isFinite(total) ? Math.max(0, Math.min(5040, Math.floor(total))) : 0;
  const normalized = weights.map((w) => (Number.isFinite(w) ? Math.max(0, Math.min(100, w)) : 0));
  const sum = normalized.reduce((a, b) => a + b, 0);
  if (!sum) return normalized.map(() => 0);
  const exact = normalized.map((w) => (safe * w) / sum);
  const result = exact.map(Math.floor);
  let left = safe - result.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, i) => ({ i, f: v - result[i] }))
    .sort((a, b) => b.f - a.f || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    result[i]++;
    left--;
  }
  return result;
}
