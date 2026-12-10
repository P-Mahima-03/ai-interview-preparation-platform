export function answerMetrics(text: string, wordsPerMinute = 130) {
  const words = text.trim().match(/[^\s]+/g) ?? [];
  const sentences = text
    .trim()
    .split(/[.!?]+/)
    .filter((s) => s.trim()).length;
  const filler = words.filter((w) =>
    /^(um|uh|erm|basically|actually)$/i.test(w.replace(/[^a-z]/gi, "")),
  ).length;
  return {
    words: words.length,
    sentences,
    filler,
    estimatedSeconds: Math.ceil((words.length / Math.max(1, wordsPerMinute)) * 60),
  };
}
