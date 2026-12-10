export type RecallGrade = "remembered" | "retry";
export function recallResults(grades: Readonly<Record<string, RecallGrade>>) {
  const values = Object.values(grades);
  const remembered = values.filter((v) => v === "remembered").length;
  return {
    remembered,
    retry: values.length - remembered,
    total: values.length,
    percent: values.length ? Math.round((remembered / values.length) * 100) : 0,
  };
}
