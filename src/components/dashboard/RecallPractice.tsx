import { useState } from "react";
import { buildRecallDeck, type RecallCard } from "@/lib/recall-deck";
import { recallResults, type RecallGrade } from "@/lib/recall-results";
import { RecallCardView } from "./RecallCardView";
import { Button } from "@/components/ui/button";
export function RecallPractice({ cards }: { cards: RecallCard[] }) {
  const [difficulty, setDifficulty] = useState("all");
  const [deck, setDeck] = useState<RecallCard[]>([]);
  const [grades, setGrades] = useState<Record<string, RecallGrade>>({});
  const result = recallResults(grades);
  const active = deck.find((c) => !(c.id in grades));
  function start() {
    setDeck(buildRecallDeck(cards, difficulty));
    setGrades({});
  }
  return (
    <details className="mb-6 space-y-3 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Active recall practice</summary>
      <p className="text-sm text-muted-foreground">
        Try answering before revealing the reference answer. Results are self-assessed.
      </p>
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Recall difficulty"
          className="rounded border bg-background p-2"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          {["all", "easy", "medium", "hard"].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <Button onClick={start}>Start new deck</Button>
      </div>
      {active && (
        <RecallCardView
          key={active.id}
          card={active}
          onGrade={(grade) => setGrades((old) => ({ ...old, [active.id]: grade }))}
        />
      )}
      <p aria-live="polite">
        {result.total}/{deck.length} reviewed · {result.percent}% remembered
      </p>
      {deck.length > 0 && !active && (
        <Button
          variant="outline"
          onClick={() => {
            setDeck(deck.filter((c) => grades[c.id] === "retry"));
            setGrades({});
          }}
        >
          Retry missed cards
        </Button>
      )}
    </details>
  );
}
