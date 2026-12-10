import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePracticePlan } from "@/hooks/use-practice-plan";
import { addTask } from "@/lib/practice-plan";

export function PracticePlanner({
  userId,
  weeklyCompleted,
}: {
  userId: string;
  weeklyCompleted: number | null;
}) {
  const { plan, update, ready, storageError } = usePracticePlan(userId);
  const [title, setTitle] = useState("");
  const completed = plan.tasks.filter((task) => task.done).length;
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = addTask(plan, title, crypto.randomUUID());
    if (next !== plan) {
      update(next);
      setTitle("");
    }
  }
  return (
    <section
      className="mt-8 rounded-2xl border border-border bg-card p-6"
      aria-label="Practice planner"
    >
      <h2 className="text-lg font-bold">Practice planner</h2>
      <p className="text-sm text-muted-foreground">
        Set a rolling seven-day question target and keep a personal checklist on this browser.
      </p>
      {!ready ? (
        <p role="status">Loading plan…</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label htmlFor="weekly-target" className="text-sm font-medium">
              Question target
            </label>
            <select
              id="weekly-target"
              className="rounded-md border bg-background p-2"
              value={plan.target}
              onChange={(e) => update({ ...plan, target: Number(e.target.value) })}
            >
              {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="text-sm">
              {weeklyCompleted === null
                ? "Activity unavailable"
                : `${weeklyCompleted} / ${plan.target} completed`}
            </span>
          </div>
          {weeklyCompleted !== null && (
            <progress
              className="mt-3 w-full"
              aria-label="Weekly question goal"
              max={plan.target}
              value={Math.min(weeklyCompleted, plan.target)}
            />
          )}
          <form onSubmit={add} className="mt-5 flex gap-2">
            <Input
              aria-label="Practice task"
              placeholder="e.g. Revise SQL joins"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Button type="submit" disabled={!title.trim() || plan.tasks.length >= 30}>
              Add
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            {completed} of {plan.tasks.length} tasks done
          </p>
          <ul className="mt-2 space-y-2">
            {plan.tasks.map((task) => (
              <li key={task.id} className="flex items-center gap-3 rounded-md border p-2">
                <label className="flex min-w-0 flex-1 items-center gap-2 break-all">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() =>
                      update({
                        ...plan,
                        tasks: plan.tasks.map((item) =>
                          item.id === task.id ? { ...item, done: !item.done } : item,
                        ),
                      })
                    }
                  />
                  <span className={task.done ? "line-through text-muted-foreground" : ""}>
                    {task.title}
                  </span>
                </label>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Remove ${task.title}`}
                  onClick={() =>
                    update({ ...plan, tasks: plan.tasks.filter((item) => item.id !== task.id) })
                  }
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
          {storageError && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              Browser storage unavailable. Changes may be lost when you leave.
            </p>
          )}
        </>
      )}
    </section>
  );
}
