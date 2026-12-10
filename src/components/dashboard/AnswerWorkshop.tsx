import { useState } from "react";
import { answerFrameworks, composeAnswer, type Framework } from "@/lib/answer-structure";
import { AnswerMetrics } from "./AnswerMetrics";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
export function AnswerWorkshop() {
  const [framework, setFramework] = useState<Framework>("star");
  const [drafts, setDrafts] = useState<Record<Framework, string[]>>({
    star: ["", "", "", ""],
    technical: ["", "", "", ""],
  });
  const [status, setStatus] = useState("");
  const parts = drafts[framework];
  const answer = composeAnswer(framework, parts);
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Answer workshop</summary>
      <p className="mt-2 text-sm text-muted-foreground">
        Organize a practice answer before starting a mock. Metrics describe text, not accuracy.
        Drafts are not saved.
      </p>
      <div className="my-3 flex gap-2">
        {(Object.keys(answerFrameworks) as Framework[]).map((f) => (
          <Button
            key={f}
            variant={framework === f ? "default" : "outline"}
            onClick={() => {
              setFramework(f);
              setStatus("");
            }}
          >
            {answerFrameworks[f].title}
          </Button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {answerFrameworks[framework].sections.map((s, i) => (
          <label key={s.label} className="text-sm font-medium">
            {s.label}
            <Textarea
              className="mt-1"
              placeholder={s.prompt}
              maxLength={1500}
              value={parts[i]}
              onChange={(e) => {
                const next = [...parts];
                next[i] = e.target.value;
                setDrafts({ ...drafts, [framework]: next });
                setStatus("");
              }}
            />
          </label>
        ))}
      </div>
      <div className="mt-3">
        <AnswerMetrics text={parts.join(" ")} />
      </div>
      <pre className="mt-3 whitespace-pre-wrap break-words rounded bg-secondary p-3 text-sm">
        {answer || "Your structured answer will appear here."}
      </pre>
      <div className="mt-3 flex gap-2">
        <Button
          disabled={!answer}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(answer);
              setStatus("Copied");
            } catch {
              setStatus("Copy failed; select the preview text manually.");
            }
          }}
        >
          Copy answer
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setDrafts({ ...drafts, [framework]: ["", "", "", ""] });
            setStatus("Cleared");
          }}
        >
          Clear draft
        </Button>
      </div>
      <p role="status" className="text-sm">
        {status}
      </p>
    </details>
  );
}
