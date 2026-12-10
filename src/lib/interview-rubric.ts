export const rubric = [
  { id: "clarity", label: "Clarity" },
  { id: "relevance", label: "Relevance" },
  { id: "evidence", label: "Specific examples" },
  { id: "delivery", label: "Delivery" },
] as const;
export type RubricId = (typeof rubric)[number]["id"];
export function normalizeRating(value: number) {
  return Number.isFinite(value) ? Math.max(1, Math.min(5, Math.round(value))) : 1;
}
