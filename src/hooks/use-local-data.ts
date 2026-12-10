import { useCallback, useEffect, useState } from "react";
import { inspectLocalData, type LocalEntry } from "@/lib/local-data";
import { clearLocalEntry, exportLocalData } from "@/lib/local-data-export";
export function useLocalData(userId: string) {
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [error, setError] = useState("");
  const refresh = useCallback(() => {
    try {
      setEntries(inspectLocalData(localStorage, userId));
      setError("");
    } catch {
      setError("Browser storage is unavailable.");
    }
  }, [userId]);
  useEffect(() => {
    refresh();
  }, [refresh]);
  function remove(key: string) {
    try {
      clearLocalEntry(localStorage, userId, key);
      refresh();
    } catch {
      setError("Could not remove the local record.");
    }
  }
  function download() {
    try {
      const blob = new Blob([exportLocalData(localStorage, userId)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "interview-local-data.json";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError("");
    } catch {
      setError("Could not export local records.");
    }
  }
  return { entries, error, refresh, remove, download };
}
