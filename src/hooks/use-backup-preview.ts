import { useRef, useState } from "react";
import { previewBackup } from "@/lib/backup-preview";
export function useBackupPreview() {
  const generation = useRef(0);
  const [rows, setRows] = useState<ReturnType<typeof previewBackup> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function inspect(file: File) {
    const id = ++generation.current;
    setRows(null);
    setError("");
    setLoading(true);
    try {
      if (file.size > 2_000_000) throw new Error("File exceeds 2 MB");
      const result = previewBackup(await file.text());
      if (id === generation.current) setRows(result);
    } catch (e) {
      if (id === generation.current)
        setError(e instanceof Error ? e.message : "Cannot read backup");
    } finally {
      if (id === generation.current) setLoading(false);
    }
  }
  function clear() {
    generation.current++;
    setRows(null);
    setError("");
    setLoading(false);
  }
  return { rows, error, loading, inspect, clear };
}
