export const answerFrameworks = {
  star: {
    title: "STAR",
    sections: [
      { label: "Situation", prompt: "What was the context?" },
      { label: "Task", prompt: "What were you responsible for?" },
      { label: "Action", prompt: "What did you personally do?" },
      { label: "Result", prompt: "What changed and how did you measure it?" },
    ],
  },
  technical: {
    title: "Technical explanation",
    sections: [
      { label: "Problem", prompt: "State the requirement and constraints." },
      { label: "Approach", prompt: "Describe the method and alternatives." },
      { label: "Trade-offs", prompt: "Explain complexity, risks and limitations." },
      { label: "Validation", prompt: "Describe tests or edge cases." },
    ],
  },
} as const;
export type Framework = keyof typeof answerFrameworks;
export function composeAnswer(framework: Framework, sections: string[]) {
  return answerFrameworks[framework].sections
    .map((s, i) => ({ label: s.label, value: (sections[i] ?? "").trim() }))
    .filter((s) => s.value)
    .map((s) => `${s.label}: ${s.value}`)
    .join("\n\n");
}
