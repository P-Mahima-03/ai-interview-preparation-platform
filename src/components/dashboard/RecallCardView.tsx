import { useState } from "react";
import type { RecallCard } from "@/lib/recall-deck";
import type { RecallGrade } from "@/lib/recall-results";
import { Button } from "@/components/ui/button";
export function RecallCardView({
  card,
  onGrade,
}: {
  card: RecallCard;
  onGrade: (grade: RecallGrade) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="space-y-3 rounded-xl border p-4">
      <h3 className="font-semibold">{card.title}</h3>
      <p>{card.question}</p>
      {revealed ? (
        <>
          <p className="whitespace-pre-wrap rounded-lg bg-secondary p-3">{card.answer}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => onGrade("remembered")}>Remembered</Button>
            <Button variant="outline" onClick={() => onGrade("retry")}>
              Need practice
            </Button>
          </div>
        </>
      ) : (
        <Button variant="outline" onClick={() => setRevealed(true)}>
          Reveal answer
        </Button>
      )}
    </div>
  );
}
