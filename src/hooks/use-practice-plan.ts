import { useEffect, useState } from "react";
import { readPlan, type PracticePlan } from "@/lib/practice-plan";

export function usePracticePlan(userId: string) {
  const key = `intervize-practice-plan:${userId}`;
  const [plan, setPlan] = useState<PracticePlan>(() => readPlan(null));
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      setPlan(readPlan(localStorage.getItem(key)));
      setStorageError(false);
    } catch {
      setPlan(readPlan(null));
      setStorageError(true);
    }
    setReadyKey(key);
  }, [key]);
  function update(next: PracticePlan) {
    if (readyKey !== key) return;
    setPlan(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }
  return { plan, update, ready: readyKey === key, storageError };
}
