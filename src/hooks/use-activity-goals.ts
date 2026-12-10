import { useEffect, useState } from "react";
import { defaultGoals, parseActivityGoals, type ActivityGoals } from "@/lib/activity-goals";
export function useActivityGoals(userId: string) {
  const key = `intervize-activity-goals:${userId}`;
  const [goals, setGoals] = useState(defaultGoals);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      setGoals(parseActivityGoals(localStorage.getItem(key)));
      setError(false);
    } catch {
      setError(true);
    }
    setReady(true);
  }, [key]);
  function update(next: ActivityGoals) {
    if (!ready) return;
    setGoals(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setError(false);
    } catch {
      setError(true);
    }
  }
  return { goals, update, ready, error };
}
