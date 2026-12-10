import { useEffect, useState } from "react";
import { readinessKey, parseReadiness } from "@/lib/readiness-storage";
export function useReadiness(userId: string) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      setIds(parseReadiness(localStorage.getItem(readinessKey(userId))));
    } catch {
      setError(true);
    } finally {
      setReady(true);
    }
  }, [userId]);
  function update(next: string[]) {
    setIds(next);
    try {
      localStorage.setItem(readinessKey(userId), JSON.stringify(next));
      setError(false);
    } catch {
      setError(true);
    }
  }
  return { ids, ready, error, update };
}
