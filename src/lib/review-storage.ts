import type { Review } from "./review-schedule";
export function parseReviews(raw: string | null): Review[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return [];
    const seen = new Set<string>();
    return value
      .filter((r): r is Review => {
        if (
          !r ||
          typeof r.id !== "string" ||
          !r.id ||
          seen.has(r.id) ||
          !Number.isFinite(r.due) ||
          !Number.isInteger(r.interval) ||
          r.interval < 0 ||
          r.interval > 90 ||
          !Number.isSafeInteger(r.repetitions) ||
          r.repetitions < 0
        )
          return false;
        seen.add(r.id);
        return true;
      })
      .slice(0, 1000);
  } catch {
    return [];
  }
}
