export type RecallCard = {
  id: string;
  title: string;
  question: string;
  answer: string | null;
  difficulty: string;
};
export function buildRecallDeck(cards: RecallCard[], difficulty: string, limit = 10) {
  return cards
    .filter((c) => c.answer?.trim() && (difficulty === "all" || c.difficulty === difficulty))
    .slice(0, Math.max(0, limit));
}
