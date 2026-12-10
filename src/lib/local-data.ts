export const localDataTypes = [
  { label: "Question history", prefix: "recentlyViewedQuestionIds" },
  { label: "Mock interview draft", prefix: "mock-interview-progress" },
  { label: "Practice plan", prefix: "intervize-practice-plan" },
  { label: "Notification preferences", prefix: "intervize-notifications" },
  { label: "Spaced reviews", prefix: "intervize-reviews" },
  { label: "Interview readiness", prefix: "intervize-readiness" },
  { label: "Activity goals", prefix: "intervize-activity-goals" },
] as const;
export type LocalEntry = { label: string; key: string; bytes: number; present: boolean };
export function inspectLocalData(storage: Pick<Storage, "getItem">, userId: string): LocalEntry[] {
  return localDataTypes.map((t) => {
    const key = `${t.prefix}:${userId}`;
    const value = storage.getItem(key);
    return {
      label: t.label,
      key,
      bytes: value === null ? 0 : new TextEncoder().encode(value).length,
      present: value !== null,
    };
  });
}
