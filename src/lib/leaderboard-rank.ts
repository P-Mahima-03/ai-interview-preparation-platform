export type RankProfile = {
  id: string;
  full_name: string | null;
  xp: number;
  daily_streak: number;
};
export type RankedLearner = {
  id: string;
  name: string;
  xp: number;
  streak: number;
  isMe: boolean;
  rank: number;
};
export function rankLearners(profiles: RankProfile[], userId?: string): RankedLearner[] {
  const sorted = [...profiles].sort((a, b) => b.xp - a.xp || a.id.localeCompare(b.id));
  let rank = 0;
  return sorted.map((p, i) => {
    if (i === 0 || p.xp !== sorted[i - 1].xp) rank = i + 1;
    return {
      id: p.id,
      name: p.full_name?.trim() || "Learner",
      xp: p.xp,
      streak: p.daily_streak,
      isMe: p.id === userId,
      rank,
    };
  });
}
