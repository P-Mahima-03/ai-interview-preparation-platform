export type MockFeedback = {
  communication: number;
  technical: number;
  confidence: number;
  problemSolving: number;
  overall: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
};

export function generateFeedback(answers: string[]): MockFeedback {
  const lengths = answers.map((a) => a.trim().length);
  const totalChars = lengths.reduce((a, b) => a + b, 0);
  const avgLen = totalChars / Math.max(1, answers.length);
  const filledRatio = lengths.filter((l) => l > 30).length / Math.max(1, answers.length);

  const technical = clamp(Math.round(filledRatio * 60 + Math.min(avgLen / 5, 40)));
  const communication = clamp(Math.round(filledRatio * 65 + Math.min(avgLen / 6, 35)));
  const confidence = clamp(Math.round(filledRatio * 100));
  const problemSolving = clamp(Math.round(filledRatio * 60 + Math.min(avgLen / 5, 40)));
  const overall = Math.round((technical + communication + confidence + problemSolving) / 4);

  const summary =
    overall >= 85
      ? "High practice completion — verify technical accuracy separately."
      : overall >= 70
        ? "Solid performance with room to sharpen."
        : overall >= 55
          ? "Promising — keep iterating on depth."
          : "Strong foundation needed before next round.";

  return {
    communication,
    technical,
    confidence,
    problemSolving,
    overall,
    summary,
    strengths:
      totalChars === 0
        ? []
        : [
            avgLen > 200 ? "Detailed responses" : "Response text provided",
            filledRatio > 0.7
              ? "Strong engagement across every question"
              : "Some questions received a substantial response",
            "Review technical accuracy against reference answers.",
          ],
    weaknesses: [
      avgLen < 120
        ? "Answers could include more depth and tradeoffs"
        : "Some answers ran long without a clear summary",
      "Limited use of concrete examples or real-world scenarios",
      filledRatio < 0.7
        ? "A few questions were skipped or under-developed"
        : "Check edge cases against reference solutions",
    ],
    suggestions: [
      "Practice the STAR method for behavioral answers",
      "Verbalize time and space complexity for every coding solution",
      "Rehearse with a 30-second elevator summary before diving in",
    ],
  };
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, n));
}
