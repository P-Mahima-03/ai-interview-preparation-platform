import { useState, useEffect } from "react";
import { useReviews } from "@/hooks/use-reviews";
import { dueReviews, type Rating } from "@/lib/review-schedule";
import { Button } from "@/components/ui/button";
type Item = { id: string; title: string; question: string; answer: string | null };
export function ReviewQueue({ userId, questions }: { userId: string; questions: Item[] }) {
  const { reviews, ready, error, rate } = useReviews(userId);
  const [selected, setSelected] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const due = dueReviews(reviews, now).filter((r) => questions.some((q) => q.id === r.id));
  const current = questions.find((q) => q.id === selected);
  const record = reviews.find((r) => r.id === selected);
  function choose(id: string) {
    setSelected(id);
    setRevealed(false);
  }
  function score(rating: Rating) {
    if (!current) return;
    rate(current.id, rating);
    setSelected("");
    setRevealed(false);
  }
  return (
    <section className="mb-6 rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Spaced review</h2>
      <p className="text-sm text-muted-foreground">
        Review questions from memory and schedule your next revision on this device.
      </p>
      <p className="mt-2 text-sm">
        {due.length} due · {reviews.length} scheduled
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <select
          aria-label="Question to review"
          className="min-w-0 max-w-full rounded border bg-background p-2"
          value={selected}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Choose a question</option>
          {questions.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title}
            </option>
          ))}
        </select>
        <Button variant="outline" disabled={!due.length} onClick={() => choose(due[0].id)}>
          Next due
        </Button>
      </div>
      {current && (
        <div className="mt-4 space-y-3">
          <p className="font-medium">{current.question}</p>
          {record && <p className="text-xs">Scheduled: {new Date(record.due).toLocaleString()}</p>}
          {revealed ? (
            <>
              <p className="whitespace-pre-wrap rounded bg-secondary p-3 text-sm">
                {current.answer ?? "No sample answer available; assess your recall independently."}
              </p>
              <div className="flex flex-wrap gap-2">
                {(["again", "hard", "good"] as const).map((r) => (
                  <Button key={r} disabled={!ready} variant="outline" onClick={() => score(r)}>
                    {r}
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <Button onClick={() => setRevealed(true)}>Reveal sample answer</Button>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Review storage unavailable; changes may not persist.
        </p>
      )}
    </section>
  );
}
