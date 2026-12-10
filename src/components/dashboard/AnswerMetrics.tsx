import { answerMetrics } from "@/lib/answer-metrics";
export function AnswerMetrics({ text }: { text: string }) {
  const m = answerMetrics(text);
  return (
    <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
      {[
        ["Words", m.words],
        ["Sentences", m.sentences],
        ["Possible filler words", m.filler],
        ["Estimated speaking time", `${m.estimatedSeconds}s`],
      ].map(([label, value]) => (
        <div key={label} className="rounded border p-2">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-bold">{value}</p>
        </div>
      ))}
    </div>
  );
}
