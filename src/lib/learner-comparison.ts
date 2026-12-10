export type CompareLearner = { id: string; name: string; xp: number; streak: number; rank: number };
export function compareLearners(first: CompareLearner, second: CompareLearner) {
  return {
    xp: first.xp - second.xp,
    streak: first.streak - second.streak,
    rank: second.rank - first.rank,
  };
}
