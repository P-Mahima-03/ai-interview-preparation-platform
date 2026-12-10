export const readinessItems = [
  { id: "role", text: "Review the job description" },
  { id: "examples", text: "Prepare two project examples" },
  { id: "questions", text: "Prepare questions for the interviewer" },
  { id: "equipment", text: "Check microphone and internet" },
  { id: "resume", text: "Review your resume" },
  { id: "timing", text: "Confirm interview time and timezone" },
] as const;
export function readinessProgress(ids: readonly string[]) {
  const count = readinessItems.filter((i) => ids.includes(i.id)).length;
  return {
    count,
    total: readinessItems.length,
    percent: Math.round((count / readinessItems.length) * 100),
  };
}
