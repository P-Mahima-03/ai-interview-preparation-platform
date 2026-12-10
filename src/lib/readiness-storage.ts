export function readinessKey(userId: string) {
  return `intervize-readiness:${userId}`;
}
export function parseReadiness(raw: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((v): v is string => typeof v === "string"))]
      : [];
  } catch {
    return [];
  }
}
