import { useState } from "react";
import { rehearsalPrompts } from "@/lib/rehearsal-prompts";
import { rehearsalClock } from "@/lib/rehearsal-timing";
import { useRehearsalTimer } from "@/hooks/use-rehearsal-timer";
import { Button } from "@/components/ui/button";
export function RehearsalPanel() {
  const [index, setIndex] = useState(0);
  const prompt = rehearsalPrompts[index];
  const timer = useRehearsalTimer(prompt.seconds);
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="cursor-pointer font-bold">Timed speaking rehearsal</summary>
      <p className="my-2 text-sm text-muted-foreground">
        Practice aloud. No audio is recorded or evaluated.
      </p>
      <select
        aria-label="Rehearsal prompt"
        className="rounded border bg-background p-2"
        value={index}
        onChange={(e) => {
          timer.reset();
          setIndex(Number(e.target.value));
        }}
      >
        {rehearsalPrompts.map((p, i) => (
          <option key={p.id} value={i}>
            {p.title}
          </option>
        ))}
      </select>
      <p className="my-3">{prompt.prompt}</p>
      <div className="flex flex-wrap items-center gap-3">
        <strong className="text-2xl tabular-nums">{rehearsalClock(timer.remaining)}</strong>
        <Button disabled={timer.running} onClick={timer.start}>
          Start rehearsal
        </Button>
        <Button variant="outline" onClick={timer.reset}>
          Reset
        </Button>
        {timer.remaining === 0 && <span role="status">Time is up.</span>}
      </div>
    </details>
  );
}
