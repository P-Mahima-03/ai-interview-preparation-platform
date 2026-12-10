export const rehearsalPrompts = [
  {
    id: "intro",
    title: "Introduce yourself",
    prompt: "Summarize your background, relevant skills and career goal.",
    seconds: 60,
  },
  {
    id: "project",
    title: "Explain a project",
    prompt: "Describe the problem, your contribution, technical choices and outcome.",
    seconds: 120,
  },
  {
    id: "failure",
    title: "Discuss a setback",
    prompt: "Explain a challenge, your response, and what you learned.",
    seconds: 90,
  },
  {
    id: "debug",
    title: "Debug an issue",
    prompt: "Explain how you reproduce, isolate, fix and verify a bug.",
    seconds: 90,
  },
  {
    id: "team",
    title: "Team collaboration",
    prompt: "Describe a disagreement and how you worked toward a solution.",
    seconds: 90,
  },
] as const;
